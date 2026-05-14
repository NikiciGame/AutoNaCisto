from flask import Blueprint

route = Blueprint('routes', __name__, url_prefix='/zakaznik')
api_route = Blueprint('api_routes', __name__, url_prefix='/consumer/api')

from . import api_routes, routes