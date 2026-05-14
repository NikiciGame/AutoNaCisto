from . import db

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(80), nullable=False)

class Customer(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)

class Operator(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)


class BusinessPilotLead(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    company_name = db.Column(db.String(140), nullable=False)
    area = db.Column(db.String(140), nullable=False)
    phone = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(140), nullable=False)
    services = db.Column(db.Text, nullable=False, default="")
    note = db.Column(db.Text, nullable=False, default="")
    created_at = db.Column(db.DateTime, server_default=db.func.now(), nullable=False)


class CustomerInterest(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(140), nullable=False)
    city = db.Column(db.String(140), nullable=False, default="")
    note = db.Column(db.Text, nullable=False, default="")
    source = db.Column(db.String(80), nullable=False, default="landing")
    created_at = db.Column(db.DateTime, server_default=db.func.now(), nullable=False)


class CustomerRequest(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    company_id = db.Column(db.String(140), nullable=False)
    company_name = db.Column(db.String(140), nullable=False)
    customer_name = db.Column(db.String(120), nullable=False)
    contact = db.Column(db.String(140), nullable=False)
    preferred_time = db.Column(db.String(140), nullable=False)
    service = db.Column(db.String(180), nullable=False)
    note = db.Column(db.Text, nullable=False, default="")
    created_at = db.Column(db.DateTime, server_default=db.func.now(), nullable=False)
