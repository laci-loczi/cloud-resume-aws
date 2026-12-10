"""Unit tests for the visitor counter. Run: python -m pytest backend"""

import os
import sys
from unittest import mock

os.environ.setdefault("TABLE_NAME", "test-table")
os.environ.setdefault("AWS_DEFAULT_REGION", "eu-central-1")

with mock.patch("boto3.resource"):
    sys.path.insert(0, os.path.dirname(__file__))
    import handler  # noqa: E402


def _event(method="GET", cookies=None):
    event = {"requestContext": {"http": {"method": method}}}
    if cookies is not None:
        event["cookies"] = cookies
    return event


def test_first_visit_increments_and_sets_cookie():
    handler.TABLE = mock.Mock()
    handler.TABLE.update_item.return_value = {"Attributes": {"count": 7}}

    resp = handler.handler(_event(), None)

    assert resp["statusCode"] == 200
    assert resp["body"] == '{"count": 7}'
    assert resp["cookies"][0].startswith("lv=1;")
    handler.TABLE.get_item.assert_not_called()


def test_returning_visitor_only_reads():
    handler.TABLE = mock.Mock()
    handler.TABLE.get_item.return_value = {"Item": {"pk": "visitors", "count": 7}}

    resp = handler.handler(_event(cookies=["other=x", "lv=1"]), None)

    assert resp["statusCode"] == 200
    assert resp["body"] == '{"count": 7}'
    assert "cookies" not in resp
    handler.TABLE.update_item.assert_not_called()


def test_rejects_post():
    handler.TABLE = mock.Mock()
    assert handler.handler(_event("POST"), None)["statusCode"] == 405
    handler.TABLE.update_item.assert_not_called()


def test_dynamodb_failure_returns_503():
    from botocore.exceptions import ClientError

    handler.TABLE = mock.Mock()
    handler.TABLE.update_item.side_effect = ClientError(
        {"Error": {"Code": "ProvisionedThroughputExceededException", "Message": "x"}}, "UpdateItem"
    )
    assert handler.handler(_event(), None)["statusCode"] == 503
