# Blanket Run: Data Model

Blanket Run connects volunteers, collection points and shelters in Visakhapatnam so donated blankets and jackets reach the people who need them.

**Stack:** Amplify Hosting (frontend) → AWS Lambda (API, public Function URL) → Amazon DynamoDB (data), all in `ap-southeast-2` (Sydney).

This document marks each attribute as **Exists** (in the live table and Lambda code today) or **Planned** (to be added during Winter Hacks).

## Tables

### Bundles (existing, being extended)

A bundle is a pile of donated items waiting at a collection point.

| Attribute | Type | Status | Notes |
|---|---|---|---|
| `bundleId` | String | Exists | **Partition key.** Example: `b001` |
| `collectionPoint` | String | Exists | Where volunteers pick it up, e.g. `R&B Community Hall` |
| `quantity` | Number | Exists | Number of items in the bundle |
| `status` | String | Exists | `available` → `claimed` → `delivered` (`delivered` is planned) |
| `claimedBy` | String | Exists | Volunteer name, set by the Lambda when a bundle is claimed |
| `claimedAt` | String | Planned | ISO timestamp, set when claimed |
| `deliveredAt` | String | Planned | ISO timestamp, set when delivered |
| `deliveredBy` | String | Planned | Volunteer name, set when delivered |
| `shelterId` | String | Planned | Destination shelter. Optional until a pickup is matched |
| `item` | String | Planned | `blankets` or `jackets` |
| `address`, `lat`, `lng` | String, Number, Number | Planned | Location of the collection point (for a map, if time allows) |
| `createdAt` | String | Planned | ISO timestamp |

### Shelters (planned)

A shelter is a place that receives items and posts what it needs.

| Attribute | Type | Notes |
|---|---|---|
| `shelterId` | String | **Partition key.** Example: `s001` |
| `name` | String | Shelter name |
| `address` | String | Street address or area |
| `lat`, `lng` | Number | Coordinates |
| `ownerUserId` | String | Empty for now. Will hold the login user ID if Cognito is added |

### Needs (planned)

A need is a request from a shelter for a specific item and quantity.

| Attribute | Type | Notes |
|---|---|---|
| `needId` | String | **Partition key.** Example: `n001` |
| `shelterId` | String | Which shelter asked |
| `item` | String | `blankets` or `jackets` |
| `quantity` | Number | How many are needed |
| `status` | String | `open` → `fulfilled` |
| `createdAt` | String | ISO timestamp |

### Users

There is no Users table in the first version. Volunteers type their name when they claim a bundle, and it is stored in `claimedBy`. If Cognito login is added, Cognito stores the users and their role (volunteer or shelter), so no separate table is needed.

## Status flows

```
Bundle:  available --claim--> claimed --mark delivered--> delivered
Need:    open ---------------------------------------> fulfilled
```

Claiming uses a DynamoDB **conditional write** (`status = available`), so two volunteers cannot claim the same bundle. This is already implemented in the Lambda. "Mark delivered" will use the same pattern (`status = claimed`).

## API (Lambda Function URL)

| Method | Purpose | Body | Status |
|---|---|---|---|
| `GET` | List all bundles (scan of `Bundles`) | none | Exists |
| `POST` | Claim a bundle | `{ "bundleId", "volunteer" }` | Exists |
| `GET` needs | List open needs with shelter names | none | Planned |
| `POST` deliver | Mark a claimed bundle delivered | `{ "bundleId", "volunteer" }` | Planned |

## Access patterns

| What the app needs | How it is done |
|---|---|
| List all bundles and their status | Scan `Bundles` |
| Claim a bundle | `UpdateItem` on `bundleId`, condition `status = available` |
| Mark a bundle delivered | `UpdateItem` on `bundleId`, condition `status = claimed` |
| List open needs with the shelter name | Scan `Needs`, then look up each `shelterId` in `Shelters` |
| Show a shelter's details | `GetItem` on `shelterId` |

The data set is small (tens of items), so scans are fine and no secondary indexes are needed. If the data grew, an index on `status` or `shelterId` would be the first change.

## Example items

Bundle as it is today:

```json
{
  "bundleId": "b001",
  "collectionPoint": "R&B Community Hall",
  "quantity": 20,
  "status": "available"
}
```

Bundle after the planned changes (delivered):

```json
{
  "bundleId": "b001",
  "collectionPoint": "R&B Community Hall",
  "item": "blankets",
  "quantity": 20,
  "status": "delivered",
  "shelterId": "s001",
  "claimedBy": "Suma",
  "claimedAt": "2026-12-18T10:00:00Z",
  "deliveredAt": "2026-12-18T13:00:00Z"
}
```

Shelter:

```json
{
  "shelterId": "s001",
  "name": "Example Shelter",
  "address": "Visakhapatnam",
  "lat": 17.7231,
  "lng": 83.3013
}
```

Need:

```json
{
  "needId": "n001",
  "shelterId": "s001",
  "item": "blankets",
  "quantity": 40,
  "status": "open",
  "createdAt": "2026-12-17T12:00:00Z"
}
```