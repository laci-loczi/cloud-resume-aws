# Visitor counter: DynamoDB table + Lambda behind a Function URL that only
# CloudFront can call (AWS_IAM auth + Origin Access Control).

resource "aws_dynamodb_table" "visitors" {
  name         = "${var.project}-visitors"
  hash_key     = "pk"
  billing_mode = "PROVISIONED"
  # 1 RCU / 1 WCU: inside the always-free 25/25, and a hard ceiling on cost.
  read_capacity  = 1
  write_capacity = 1

  attribute {
    name = "pk"
    type = "S"
  }
}

resource "aws_dynamodb_table_item" "visitors_seed" {
  table_name = aws_dynamodb_table.visitors.name
  hash_key   = aws_dynamodb_table.visitors.hash_key
  item = jsonencode({
    pk    = { S = "visitors" }
    count = { N = tostring(var.initial_visitor_count) }
  })

  # The Lambda owns the value after the first apply.
  lifecycle {
    ignore_changes = [item]
  }
}

data "archive_file" "visitor_counter" {
  type        = "zip"
  source_dir  = "${path.module}/../backend/visitor_counter"
  output_path = "${path.module}/.build/visitor_counter.zip"
  excludes    = ["test_handler.py", "__pycache__"]
}

data "aws_iam_policy_document" "lambda_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "visitor_counter" {
  name               = "${var.project}-visitor-counter"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume.json
}

data "aws_iam_policy_document" "visitor_counter" {
  statement {
    actions   = ["dynamodb:GetItem", "dynamodb:UpdateItem"]
    resources = [aws_dynamodb_table.visitors.arn]
  }
  statement {
    actions   = ["logs:CreateLogStream", "logs:PutLogEvents"]
    resources = ["${aws_cloudwatch_log_group.visitor_counter.arn}:*"]
  }
}

resource "aws_iam_role_policy" "visitor_counter" {
  role   = aws_iam_role.visitor_counter.id
  policy = data.aws_iam_policy_document.visitor_counter.json
}

# Short retention so logs never grow into a storage bill.
resource "aws_cloudwatch_log_group" "visitor_counter" {
  name              = "/aws/lambda/${var.project}-visitor-counter"
  retention_in_days = 7
}

resource "aws_lambda_function" "visitor_counter" {
  function_name    = "${var.project}-visitor-counter"
  role             = aws_iam_role.visitor_counter.arn
  runtime          = "python3.13"
  architectures    = ["arm64"]
  handler          = "handler.handler"
  filename         = data.archive_file.visitor_counter.output_path
  source_code_hash = data.archive_file.visitor_counter.output_base64sha256
  memory_size      = 128
  timeout          = 5

  environment {
    variables = {
      TABLE_NAME = aws_dynamodb_table.visitors.name
    }
  }

  logging_config {
    log_format = "Text"
    log_group  = aws_cloudwatch_log_group.visitor_counter.name
  }
}

resource "aws_lambda_function_url" "visitor_counter" {
  function_name      = aws_lambda_function.visitor_counter.function_name
  authorization_type = "AWS_IAM"
}

# CloudFront (and only this distribution) may invoke the function URL.
resource "aws_lambda_permission" "cloudfront_url" {
  statement_id           = "AllowCloudFrontInvokeFunctionUrl"
  action                 = "lambda:InvokeFunctionUrl"
  function_name          = aws_lambda_function.visitor_counter.function_name
  principal              = "cloudfront.amazonaws.com"
  source_arn             = aws_cloudfront_distribution.site.arn
  function_url_auth_type = "AWS_IAM"
}

# Function URLs created since late 2025 also require lambda:InvokeFunction.
resource "aws_lambda_permission" "cloudfront_invoke" {
  statement_id  = "AllowCloudFrontInvokeFunction"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.visitor_counter.function_name
  principal     = "cloudfront.amazonaws.com"
  source_arn    = aws_cloudfront_distribution.site.arn
}
