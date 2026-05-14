from flask import redirect, render_template, request, url_for

from website import db
from website.models import BusinessPilotLead
from . import route


@route.route("/pro-firmy")
def main_page():
    return render_template("operator/home.html")


@route.route("/pro-firmy/demo")
@route.route("/pro-firmy/chat-demo")
@route.route("/firma/dashboard")
def dashboard_demo():
    return render_template("operator/dashboard-demo.html")


@route.route("/pro-firmy/profil")
@route.route("/firma/profil")
def profile_setup():
    return render_template("operator/profile-setup.html")


@route.route("/pro-firmy/pilot", methods=["POST"])
def pilot_signup():
    consent_given = request.form.get("privacy_consent") == "yes"
    lead = BusinessPilotLead(
        company_name=request.form.get("company_name", "").strip(),
        area=request.form.get("area", "").strip(),
        phone=request.form.get("phone", "").strip(),
        email=request.form.get("email", "").strip(),
        services="",
        note=request.form.get("note", "").strip(),
    )

    if not all([lead.company_name, lead.area, lead.phone, lead.email]):
        return render_template(
            "operator/home.html",
            pilot_error="Vyplňte prosím jméno nebo název firmy, město, telefon a e-mail.",
            form_data=request.form,
        ), 400

    if not consent_given:
        return render_template(
            "operator/home.html",
            pilot_error="Potvrďte prosím souhlas se zpracováním kontaktních údajů.",
            form_data=request.form,
        ), 400

    db.session.add(lead)
    db.session.commit()

    return render_template(
        "operator/pilot-thanks.html",
        lead=lead,
    )


@route.route("/firma-detail")
def company_detail():
    return redirect(url_for("operator_routes.main_page"))
