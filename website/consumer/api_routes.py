from flask import jsonify, request

from website import csrf
from . import api_route


DEMO_COMPANIES = [
    {
        "id": "crystal-wash-praha",
        "name": "Crystal Wash Praha",
        "location": "Praha 5",
        "badge": "Doporučeno",
        "services": ["ruční mytí", "interiér", "vysátí interiéru", "čištění disků"],
        "best_for": ["běžně špinavé auto", "ojeté auto", "interiér"],
        "availability": "tento týden",
        "price_from": 1690,
        "rating": 4.9,
    },
    {
        "id": "detail-garage-pankrac",
        "name": "Detail Garage Pankrác",
        "location": "Praha 4",
        "badge": "Prémiová péče",
        "services": ["detailing", "ochrana laku", "tepování", "interiér", "ozon"],
        "best_for": ["detailing", "fleky", "zápach", "ochrana laku", "větší auta"],
        "availability": "zítra",
        "price_from": 2400,
        "rating": 4.8,
    },
    {
        "id": "express-auto-spa",
        "name": "Express Auto Spa",
        "location": "Praha 9",
        "badge": "Rychlé řešení",
        "services": ["rychlé mytí", "exteriér", "sušení", "kontrola kol"],
        "best_for": ["rychlé mytí", "lehce špinavé auto", "nízký rozpočet"],
        "availability": "dnes",
        "price_from": 890,
        "rating": 4.6,
    },
    {
        "id": "mobile-clean-car",
        "name": "Mobile Clean Car",
        "location": "Praha a okolí",
        "badge": "Přijedou k vám",
        "services": ["mobilní služba", "interiér", "tepování", "exteriér", "ruční mytí"],
        "best_for": ["mobilní služba", "doma", "práce", "interiér", "fleky"],
        "availability": "zítra",
        "price_from": 1990,
        "rating": 4.7,
    },
    {
        "id": "interior-care-smichov",
        "name": "Interior Care Smíchov",
        "location": "Praha 5",
        "badge": "Specialista na interiér",
        "services": ["interiér", "tepování", "čištění sedaček", "čištění koberců", "ozon"],
        "best_for": ["interiér", "fleky", "zápach", "kouř", "pes", "děti", "ojeté auto"],
        "availability": "tento týden",
        "price_from": 2200,
        "rating": 4.9,
    },
    {
        "id": "shine-pro-detailing",
        "name": "ShinePro Detailing",
        "location": "Praha 6",
        "badge": "Top detailing",
        "services": ["detailing", "leštění laku", "ochrana laku", "keramická ochrana", "interiér"],
        "best_for": ["detailing", "ochrana laku", "premium", "kvalita", "větší auta"],
        "availability": "příští týden",
        "price_from": 3900,
        "rating": 5.0,
    },
    {
        "id": "quick-wash-zlicin",
        "name": "Quick Wash Zličín",
        "location": "Praha 13",
        "badge": "Nejlevnější volba",
        "services": ["rychlé mytí", "exteriér", "vysátí interiéru", "čištění disků"],
        "best_for": ["rychlé mytí", "lehce špinavé auto", "nízký rozpočet", "dnes"],
        "availability": "dnes",
        "price_from": 790,
        "rating": 4.4,
    },
    {
        "id": "auto-fresh-hostivar",
        "name": "Auto Fresh Hostivař",
        "location": "Praha 10",
        "badge": "Cena/výkon",
        "services": ["ruční mytí", "interiér", "exteriér", "tepování", "čištění disků"],
        "best_for": ["běžně špinavé auto", "interiér", "1 500", "cena výkon"],
        "availability": "tento týden",
        "price_from": 1490,
        "rating": 4.6,
    },
    {
        "id": "premium-ozon-clean",
        "name": "Premium Ozon Clean",
        "location": "Praha 7",
        "badge": "Zápach a kouř",
        "services": ["ozon", "interiér", "tepování", "dezinfekce interiéru", "čištění sedaček"],
        "best_for": ["zápach", "kouř", "pes", "ojeté auto", "interiér"],
        "availability": "zítra",
        "price_from": 2100,
        "rating": 4.8,
    },
    {
        "id": "suv-detailing-prague",
        "name": "SUV Detailing Prague",
        "location": "Praha 8",
        "badge": "Větší auta",
        "services": ["detailing", "interiér", "tepování", "exteriér", "ochrana laku"],
        "best_for": ["suv", "dodávka", "větší auta", "hodně špinavé auto", "detailing"],
        "availability": "tento týden",
        "price_from": 3200,
        "rating": 4.7,
    },
    {
        "id": "clean-car-beroun",
        "name": "Clean Car Beroun",
        "location": "Praha-západ / Beroun",
        "badge": "Okolí Prahy",
        "services": ["ruční mytí", "interiér", "tepování", "exteriér", "vysátí interiéru"],
        "best_for": ["okolí prahy", "interiér", "běžně špinavé auto", "fleky"],
        "availability": "tento týden",
        "price_from": 1590,
        "rating": 4.5,
    },
    {
        "id": "new-car-refresh",
        "name": "New Car Refresh",
        "location": "Praha 3",
        "badge": "Pro ojetá auta",
        "services": ["interiér", "tepování", "ozon", "exteriér", "ruční mytí", "detailing"],
        "best_for": ["ojeté auto", "zanedbané auto", "zápach", "fleky", "interiér"],
        "availability": "zítra",
        "price_from": 2600,
        "rating": 4.9,
    },
]


@api_route.route("/list", methods=["POST"])
@csrf.exempt
def create_list():
    data = request.get_json(silent=True) or {}
    scored_companies = []

    for company in DEMO_COMPANIES:
        score, reasons = score_company(company, data)

        scored_companies.append({
            "id": company["id"],
            "name": company["name"],
            "location": company["location"],
            "badge": company["badge"],
            "description": create_description(company, reasons),
            "price_from": company["price_from"],
            "price_label": f"od {company['price_from']:,} Kč".replace(",", " "),
            "availability": company["availability"],
            "availability_label": company["availability"].capitalize(),
            "rating": company["rating"],
            "services": company["services"],
            "score": min(98, max(52, round(score / 1.9))),
            "reasons": reasons,
        })

    scored_companies.sort(key=lambda item: item["score"], reverse=True)

    return jsonify({"results": scored_companies})


def create_description(company, reasons):
    if reasons:
        return " · ".join(reasons)

    return (
        f"Vhodná možnost s hodnocením {company['rating']} "
        f"a cenou od {company['price_from']} Kč."
    )


def add_reason(reasons, reason):
    if reason not in reasons:
        reasons.append(reason)


def select_reasons(reasons):
    priority_terms = [
        "zápach",
        "ozon",
        "tepování",
        "sedačky",
        "fleky",
        "dostupnost",
        "termín",
        "rozpočtu",
        "větší auta",
        "ojeté",
        "hodnocení",
    ]
    selected = []

    for term in priority_terms:
        for reason in reasons:
            if term.lower() in reason.lower() and reason not in selected:
                selected.append(reason)
                break

        if len(selected) == 3:
            return selected

    for reason in reasons:
        if reason not in selected:
            selected.append(reason)

        if len(selected) == 3:
            break

    return selected


def score_company(company, data):
    score = 0
    reasons = []

    need = data.get("need_type", "").lower()
    dirt = data.get("dirt_level", "").lower()
    deadline = data.get("deadline", "").lower()
    budget = data.get("budget", "").lower()
    car_type = data.get("car_type", "").lower()

    services = " ".join(company["services"]).lower()
    best_for = " ".join(company["best_for"]).lower()

    if "ojeté" in need and ("interiér" in services or "ozon" in services):
        score += 30
        add_reason(reasons, "hodí se pro nově koupené nebo zanedbané auto")

    if any(word in need for word in ["zápach", "kouř", "pes"]):
        if "ozon" in services or "tepování" in services:
            score += 35
            add_reason(reasons, "řeší zápach, fleky nebo znečištěný interiér")

    if "rychlé" in need and "rychlé mytí" in services:
        score += 35
        add_reason(reasons, "vhodné pro rychlé umytí bez detailingu")

    if any(word in need for word in ["detail", "ochrana"]):
        if "detailing" in services or "ochrana laku" in services:
            score += 35
            add_reason(reasons, "nabízí detailing nebo ochranu laku")

    if any(word in dirt for word in ["hodně", "extrémně", "fleky"]):
        if "tepování" in services or "interiér" in services:
            score += 25
            add_reason(reasons, "vhodné pro silnější znečištění")

    if deadline == "dnes" and company["availability"].lower() == "dnes":
        score += 30
        add_reason(reasons, "má dostupnost už dnes")

    if deadline == "zítra" and company["availability"].lower() in ["dnes", "zítra"]:
        score += 25
        add_reason(reasons, "má rychlý dostupný termín")

    if deadline in ["tento pátek", "víkend", "tento týden"]:
        if company["availability"].lower() in ["dnes", "zítra", "tento týden"]:
            score += 20
            add_reason(reasons, "má dostupnost v požadovaném termínu")

    price = company["price_from"]

    if "co nejlevněji" in budget and price <= 1200:
        score += 30
        add_reason(reasons, "patří mezi nejlevnější možnosti")

    if "do 1 500" in budget and price <= 1500:
        score += 25
        add_reason(reasons, "vejde se do nižšího rozpočtu")

    if "1 500" in budget and price <= 3000:
        score += 20
        add_reason(reasons, "odpovídá zvolenému rozpočtu")

    if "3 000" in budget and price <= 5000:
        score += 15
        add_reason(reasons, "odpovídá zvolenému rozpočtu")

    if "kvalita" in budget and company["rating"] >= 4.8:
        score += 20
        add_reason(reasons, "má vysoké hodnocení")

    if car_type in ["suv", "dodávka"]:
        if "detailing" in services or "interiér" in services:
            score += 10
            add_reason(reasons, "vhodné i pro větší auta")

    # menší bonus za obecnou shodu s best_for
    keyword_pool = [
        "ojeté auto",
        "interiér",
        "fleky",
        "zápach",
        "rychlé mytí",
        "detailing",
        "ochrana laku",
        "suv",
        "dodávka",
    ]

    for keyword in keyword_pool:
        if keyword in need or keyword in dirt or keyword in car_type:
            if keyword in best_for:
                score += 8

    score += company["rating"] * 4

    return score, select_reasons(reasons)


def score_company(company, data):
    score = 38
    reasons = []

    need = data.get("need_type", "").lower()
    note = data.get("note", "").lower()
    dirt = data.get("dirt_level", "").lower()
    deadline = data.get("deadline", "").lower()
    budget = data.get("budget", "").lower()
    car_type = data.get("car_type", "").lower()
    problem_text = " ".join([need, note, dirt, car_type])

    services = " ".join(company["services"]).lower()
    best_for = " ".join(company["best_for"]).lower()

    if "ojet" in problem_text and ("interi" in services or "ozon" in services):
        score += 15
        add_reason(reasons, "hodí se pro nově koupené nebo zanedbané auto")

    if any(word in problem_text for word in ["zápach", "kouř", "pes", "chlupy"]):
        if "ozon" in services:
            score += 18
            add_reason(reasons, "řeší zápach nebo kouř přes ozon")
        if "tepov" in services or "seda" in services:
            score += 10
            add_reason(reasons, "umí tepování a čištění sedaček")

    if any(word in problem_text for word in ["fleky", "seda", "drobky"]):
        if "tepov" in services or "seda" in services:
            score += 16
            add_reason(reasons, "sedí na fleky a znečištěné sedačky")

    if "rychl" in problem_text and "rychl" in services:
        score += 20
        add_reason(reasons, "vhodné pro rychlé umytí bez detailingu")

    if any(word in problem_text for word in ["detail", "ochrana", "lak", "keram"]):
        if "detailing" in services or "ochrana laku" in services:
            score += 20
            add_reason(reasons, "nabízí detailing nebo ochranu laku")

    if any(word in dirt for word in ["hodn", "extr", "pes", "děti", "kouř", "fleky"]):
        if "tepov" in services or "interi" in services:
            score += 12
            add_reason(reasons, "má služby pro silnější znečištění interiéru")

    availability = company["availability"].lower()

    if deadline == "dnes" and availability == "dnes":
        score += 16
        add_reason(reasons, "má dostupnost už dnes")

    if deadline == "zítra" and availability in ["dnes", "zítra"]:
        score += 14
        add_reason(reasons, "má rychlý dostupný termín")

    if deadline in ["tento pátek", "víkend", "tento týden"]:
        if availability in ["dnes", "zítra", "tento týden"]:
            score += 12
            add_reason(reasons, "má dostupnost v požadovaném termínu")

    price = company["price_from"]

    if "co nejlevn" in budget and price <= 1200:
        score += 16
        add_reason(reasons, "patří mezi nejlevnější možnosti")

    if "do 1 500" in budget and price <= 1500:
        score += 14
        add_reason(reasons, "vejde se do nižšího rozpočtu")

    if "1 500" in budget and price <= 3000:
        score += 12
        add_reason(reasons, "odpovídá zvolenému rozpočtu")

    if "3 000" in budget and price <= 5000:
        score += 10
        add_reason(reasons, "odpovídá zvolenému rozpočtu")

    if "kvalita" in budget and company["rating"] >= 4.8:
        score += 15
        add_reason(reasons, "má vysoké hodnocení")

    if car_type in ["suv", "dodávka"]:
        if any(word in best_for for word in ["suv", "dodávka", "větší auta"]):
            score += 13
            add_reason(reasons, "bere větší auta jako SUV nebo dodávky")
        elif "interi" in services:
            score += 6
            add_reason(reasons, "vhodné i pro větší auta")

    keyword_pool = [
        "ojeté auto",
        "interiér",
        "fleky",
        "zápach",
        "rychlé mytí",
        "detailing",
        "ochrana laku",
        "suv",
        "dodávka",
        "pes",
        "kouř",
    ]

    for keyword in keyword_pool:
        if keyword in problem_text and keyword in best_for:
            score += 4

    score += (company["rating"] - 4) * 5

    return score, select_reasons(reasons)
