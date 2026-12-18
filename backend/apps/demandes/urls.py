from django.urls import path

from . import views

urlpatterns = [
    path("ouverture-compte/", views.AccountOpeningSubmitView.as_view(), name="account-request"),
    path("credit/", views.CreditRequestSubmitView.as_view(), name="credit-request"),
    path("suivi/", views.TrackingView.as_view(), name="tracking"),
    path("mes-demandes/", views.MyRequestsView.as_view(), name="my-requests"),
]
