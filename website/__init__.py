import os
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, render_template
from flask_login import LoginManager
from flask_sqlalchemy import SQLAlchemy
from flask_wtf.csrf import CSRFProtect


db = SQLAlchemy()
DB_NAME = "database.db"
BASE_DIR = Path(__file__).resolve().parent.parent


csrf = CSRFProtect()


def _database_uri():
    database_url = os.environ.get(
        "DATABASE_URL",
        f"sqlite:///{(BASE_DIR / 'instance' / DB_NAME).as_posix()}",
    )

    if database_url.startswith("postgres://"):
        database_url = database_url.replace("postgres://", "postgresql://", 1)

    if database_url.startswith("sqlite:///"):
        db_path = database_url.removeprefix("sqlite:///")
        if db_path != ":memory:" and not Path(db_path).is_absolute():
            sqlite_path = BASE_DIR / db_path
            sqlite_path.parent.mkdir(parents=True, exist_ok=True)
            database_url = f"sqlite:///{sqlite_path.as_posix()}"

    return database_url


def create_app():
    load_dotenv(BASE_DIR / ".env")

    app = Flask(__name__)
    app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY")
    if not app.config["SECRET_KEY"]:
        raise RuntimeError("SECRET_KEY is missing. Set it in .env or in your hosting environment.")

    app.config["SQLALCHEMY_DATABASE_URI"] = _database_uri()
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    db.init_app(app)
    csrf.init_app(app)

    # blueprints
    from .operator import route
    from .consumer import api_route as api_route_consumer
    from .consumer import route as route_consumer

    app.register_blueprint(route)
    app.register_blueprint(route_consumer)
    app.register_blueprint(api_route_consumer)

    @app.route("/")
    def public_home():
        return render_template("consumer/home.html")

    @app.route("/o-projektu")
    def about_project():
        return render_template("about.html")

    @app.route("/ochrana-osobnich-udaju")
    def privacy_policy():
        return render_template("privacy.html")

    create_database(app)

    login_manager = LoginManager()
    login_manager.login_view = "access.login_page"
    login_manager.init_app(app)

    @login_manager.user_loader
    def load_user(id):
        from website.models import User
        try:
            return db.session.get(User, int(id))
        except (TypeError, ValueError):
            return None

    return app

def create_database(app):
    with app.app_context():
        from website import models

        db.create_all()
        print("INFO: Database tables are ready.")
