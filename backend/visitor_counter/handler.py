"""Visitor counter for loczidity.me.

Invoked through a Lambda Function URL that uses AWS_IAM auth, so the only
caller that can reach it is the site's CloudFront distribution (signed with
Origin Access Control). Browsers call it same-origin at /api/visitors.

A first visit increments the counter and sets a cookie; requests that carry
the cookie only read it, so reloads within a day are not counted twice.
"""

import json
import os

import boto3
from botocore.exceptions import BotoCoreError, ClientError

TABLE = boto3.resource("dynamodb").Table(os.environ["TABLE_NAME"])
KEY = {"pk": "visitors"}
COOKIE_NAME = "lv"
COOKIE = f"{COOKIE_NAME}=1; Max-Age=86400; Path=/api; Secure; HttpOnly; SameSite=Strict"


def _response(status, body, cookies=None):
    resp = {
        "statusCode": status,
        "headers": {
            "Content-Type": "application/json",
            "Cache-Control": "no-store",
        },
        "body": json.dumps(body),
    }
    if cookies:
        resp["cookies"] = cookies
    return resp


def _has_cookie(event):
    return any(c.strip().startswith(COOKIE_NAME + "=") for c in event.get("cookies") or [])


def handler(event, _context):
    method = event.get("requestContext", {}).get("http", {}).get("method", "GET")
    if method not in ("GET", "HEAD"):
        return _response(405, {"error": "method not allowed"})

    returning = _has_cookie(event)
    try:
        if returning:
            item = TABLE.get_item(Key=KEY).get("Item") or {}
            count = int(item.get("count", 0))
        else:
            result = TABLE.update_item(
                Key=KEY,
                UpdateExpression="ADD #c :one",
                ExpressionAttributeNames={"#c": "count"},
                ExpressionAttributeValues={":one": 1},
                ReturnValues="UPDATED_NEW",
            )
            count = int(result["Attributes"]["count"])
    except (ClientError, BotoCoreError) as err:
        print(json.dumps({"level": "error", "msg": "dynamodb call failed", "error": str(err)}))
        return _response(503, {"error": "temporarily unavailable"})

    return _response(200, {"count": count}, None if returning else [COOKIE])
