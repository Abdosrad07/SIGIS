from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def api_exception_handler(exc, context):
    response = exception_handler(exc, context)

    if response is None:
        return Response(
            {
                'success': False,
                'error': {
                    'code': 'SERVER_ERROR',
                    'message': 'Erreur interne du serveur.',
                    'fields': {},
                },
                'meta': {},
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    detail = response.data
    message = 'Une erreur est survenue.'
    code = 'ERROR'
    fields = {}

    if isinstance(detail, dict):
        if 'detail' in detail and isinstance(detail['detail'], str):
            message = detail['detail']
            code = getattr(detail.get('detail'), 'code', code) or code
        # DRF ValidationError often returns field errors
        if any(k != 'detail' for k in detail.keys()):
            # could be field errors or our custom shape
            if 'error' in detail and isinstance(detail['error'], dict):
                err = detail['error']
                code = err.get('code', 'VALIDATION_ERROR')
                message = err.get('message', message)
                fields = err.get('fields', {})
            else:
                code = 'VALIDATION_ERROR'
                message = 'Les données envoyées sont invalides.'
                for k, v in detail.items():
                    if k == 'detail':
                        continue
                    if isinstance(v, list):
                        fields[k] = [str(x) for x in v]
                    else:
                        fields[k] = [str(v)]
        elif 'detail' in detail:
            # map common codes
            detail_code = getattr(detail['detail'], 'code', '')
            if response.status_code == 401:
                code = 'AUTHENTICATION_REQUIRED'
            elif response.status_code == 403:
                code = 'PERMISSION_DENIED'
            elif response.status_code == 404:
                code = 'NOT_FOUND'
            elif detail_code == 'not_authenticated':
                code = 'AUTHENTICATION_REQUIRED'
            else:
                code = str(detail_code).upper() if detail_code else code
    elif isinstance(detail, list):
        code = 'VALIDATION_ERROR'
        message = 'Les données envoyées sont invalides.'
        fields = {'non_field_errors': [str(x) for x in detail]}

    response.data = {
        'success': False,
        'error': {
            'code': code,
            'message': str(message),
            'fields': fields,
        },
        'meta': {},
    }
    return response
