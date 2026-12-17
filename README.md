# Blanket Run

Winter Hacks 2026 project, built solo on AWS.

Live demo: https://blanket-run-cxckr3.amplify.app

## Problem

Volunteer groups collecting winter blankets struggle to keep stock accurate when several volunteers claim the same bundle.

## What it does

Blanket Run has three screens:

1. **Collection points** - shows each collection point and its current blanket stock.
2. **Shelter needs** - shelters post how many blankets they need.
3. **Claim a bundle** - a volunteer claims a bundle to deliver.

**Core rule:** a bundle can be claimed by only one volunteer. Double claims are blocked using a DynamoDB conditional write (the status changes to "claimed" only if it is still "available").

## AWS services

- AWS Amplify (hosting the front end)
- AWS Lambda (backend functions, called through Function URLs)
- Amazon DynamoDB (bundles and needs tables)

## Project structure

```
blanket-run/
  frontend/   web pages
  backend/    Lambda function code
  docs/       notes and screenshots
```

## Built with

- AWS: Amplify, Lambda, DynamoDB
- HTML, CSS, JavaScript
- AI tools used: Claude (Anthropic) for planning and guidance

## How to run

(To be added)
