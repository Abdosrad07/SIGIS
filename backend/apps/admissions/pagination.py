from rest_framework.pagination import PageNumberPagination


class AdmissionPagination(PageNumberPagination):
    """Pagination for admissions conforming to API contract."""

    page_size = 20
    page_size_query_param = 'page_size'
    max_page_size = 100

    def get_paginated_response(self, data):
        return Response({
            'success': True,
            'data': data,
            'meta': {
                'pagination': {
                    'count': self.page.paginator.count,
                    'page': self.page.number,
                    'page_size': self.page_size,
                    'next': self.get_next_link(),
                    'previous': self.get_previous_link(),
                }
            }
        })