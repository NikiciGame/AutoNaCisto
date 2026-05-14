from flask import abort, jsonify, render_template, request

from website import csrf, db
from website.models import CustomerInterest
from . import route
from .api_routes import DEMO_COMPANIES, score_company


@route.route("/")
def main_page():
    return render_template("consumer/home.html")


@route.route("/demo")
def demo():
    return render_template("consumer/demo/demo.html")


@route.route("/zajem", methods=["POST"])
def customer_interest():
    consent_given = request.form.get("privacy_consent") == "yes"
    interest = CustomerInterest(
        email=request.form.get("email", "").strip(),
        city=request.form.get("city", "").strip(),
        note=request.form.get("note", "").strip(),
        source=request.form.get("source", "landing").strip() or "landing",
    )

    if not interest.email:
        return render_template(
            "consumer/home.html",
            customer_interest_error="Zadejte prosím e-mail.",
            form_data=request.form,
        ), 400

    if not consent_given:
        return render_template(
            "consumer/home.html",
            customer_interest_error="Potvrďte prosím souhlas se zpracováním kontaktních údajů.",
            form_data=request.form,
        ), 400

    db.session.add(interest)
    db.session.commit()

    return render_template(
        "consumer/customer-thanks.html",
        interest=interest,
    )


@route.route("/mycka/<company_id>")
def company_detail(company_id):
    filters = get_filters()
    company = get_company_or_404(company_id)
    score, reasons = score_company(company, filters)
    company_view = create_company_view(company, score, reasons)
    companies = create_ranked_company_views(filters)

    return render_template(
        "consumer/demo/company-detail.html",
        company=company_view,
        companies=companies,
        filters=filters,
        query_string=request.query_string.decode("utf-8"),
    )


@route.route("/rezervace/<company_id>")
def reservation(company_id):
    filters = get_filters()
    company = get_company_or_404(company_id)
    company_view = create_company_view(company)

    return render_template(
        "consumer/demo/reservation.html",
        company=company_view,
        filters=filters,
    )


def get_filters():
    return {
        "need_type": request.args.get("need_type", ""),
        "car_type": request.args.get("car_type", ""),
        "dirt_level": request.args.get("dirt_level", ""),
        "location": request.args.get("location", ""),
        "deadline": request.args.get("deadline", ""),
        "budget": request.args.get("budget", ""),
        "note": request.args.get("note", ""),
    }


def get_company_or_404(company_id):
    company = next(
        (item for item in DEMO_COMPANIES if item["id"] == company_id),
        None,
    )

    if company is None:
        abort(404)

    return company


def create_ranked_company_views(filters):
    companies = []

    for item in DEMO_COMPANIES:
        item_score, item_reasons = score_company(item, filters)
        companies.append(create_company_view(item, item_score, item_reasons))

    companies.sort(key=lambda item: item["score"], reverse=True)
    return companies


def create_company_view(company, score=0, reasons=None):
    reasons = reasons or []

    return {
        **company,
        "score": round(score),
        "reasons": reasons,
        "price_label": f"od {company['price_from']:,} Kč".replace(",", " "),
        "availability_label": company["availability"].capitalize(),
    }


@route.route("/demo-results", methods=["POST"])
@csrf.exempt
def demo_results():
    data = request.get_json(silent=True) or {}
    budget = data.get("budget", "cheapest")
    need_type = data.get("needType", "")
    deadline = data.get("deadline", "")

    results = [
        {
            "name": "Crystal Wash Praha",
            "badge": "Doporučeno",
            "description": "Vyvážená volba pro běžné čištění auta s dobrým poměrem ceny a dostupnosti.",
            "price": "1 690 Kč",
            "time": "Pátek 14:30" if deadline != "today" else "Dnes 18:10",
            "score": 94,
        },
        {
            "name": "Detail Garage Pankrác",
            "badge": "Prémiová péče",
            "description": "Vhodné pro detailing, ochranu laku nebo důkladnější čištění interiéru.",
            "price": "2 400 Kč",
            "time": "Sobota 9:00",
            "score": 88,
        },
        {
            "name": "Express Auto Spa",
            "badge": "Rychlé řešení",
            "description": "Nejrychlejší varianta, pokud chcete hlavně rychle umýt exteriér.",
            "price": "890 Kč",
            "time": "Dnes 18:10",
            "score": 81,
        },
    ]

    if budget in {"cheapest", "under-1500"}:
        results = [results[2], results[0], results[1]]

    if need_type == "detailing" or budget == "quality-first":
        results = [results[1], results[0], results[2]]

    return jsonify({"results": results})


def create_price_menu(company):
    services = " ".join(company["services"]).lower()
    items = []

    if "rychl" in services or "ru" in services:
        items.append(("Rychlé / ruční mytí", max(690, company["price_from"] - 700)))

    if "interi" in services:
        items.append(("Čištění interiéru", company["price_from"]))

    if "tepov" in services or "seda" in services:
        items.append(("Tepování sedaček", company["price_from"] + 400))

    if "ozon" in services:
        items.append(("Ozon / odstranění zápachu", company["price_from"] + 600))

    if "detail" in services:
        items.append(("Kompletní detailing", max(company["price_from"] + 1200, 3900)))

    if "ochrana laku" in services or "keram" in services:
        items.append(("Ochrana laku", max(company["price_from"] + 1800, 4900)))

    if not items:
        items.append(("Základní služba", company["price_from"]))

    return [
        {"name": name, "price": f"od {price:,} Kč".replace(",", " ")}
        for name, price in items[:5]
    ]


def create_company_view(company, score=0, reasons=None):
    reasons = reasons or []

    return {
        **company,
        "score": min(98, max(52, round(score / 1.9))),
        "reasons": reasons,
        "price_label": f"od {company['price_from']:,} Kč".replace(",", " "),
        "availability_label": company["availability"].capitalize(),
        "price_menu": create_price_menu(company),
    }
