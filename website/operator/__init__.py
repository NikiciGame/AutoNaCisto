from flask import Blueprint

route = Blueprint('operator_routes', __name__)
api_route = Blueprint('operator_api_routes', __name__, url_prefix='/api')

from . import api_routes, routes