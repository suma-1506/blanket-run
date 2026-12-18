# Blanket Run

Winter Hacks 2026 project, built solo on AWS.

**Live demo:** https://blanket-run-cxckr3.amplify.app

**Demo video:** _add the YouTube link here before submitting_

## The problem

Donated blankets pile up at a few collection points while shelters elsewhere in the city go without. Volunteers who want to help have no simple way to see where blankets are waiting, which shelters need them, and whether someone else is already on the way.

## What Blanket Run does

Blanket Run connects three things on one page:

- **Shelter needs.** Shelters post how many blankets they need. The page shows every open need and the total across all shelters.
- **Collection points.** Each collection point lists the bundle of blankets waiting there.
- **Claiming.** A volunteer enters their name and claims a bundle to deliver. Once it is claimed, nobody else can claim it, so two volunteers never go for the same bundle.

The collection points and shelters in the demo are sample data for illustration.

## How it works

```mermaid
flowchart LR
  A[Volunteer or shelter in a browser] --> B[AWS Amplify Hosting: static page]
  B --> C[AWS Lambda Function URL]
  C --> D[(DynamoDB: Bundles)]
  C --> E[(DynamoDB: Needs)]
```

1. The page is a single HTML file hosted on **AWS Amplify Hosting**.
2. The page calls one **AWS Lambda** function through a **Lambda Function URL**.
3. The function reads and writes two **Amazon DynamoDB** tables.

| Request | What it does |
| --- | --- |
| `GET /` | List all bundles |
| `GET /?type=needs` | List all shelter needs |
| `POST /` with `bundleId` and `volunteer` | Claim a bundle |
| `POST /?type=needs` with `shelterName` and `quantity` | Post a new shelter need |

### Claiming is safe against double claims

The claim uses a DynamoDB conditional write: the bundle is updated only if its status is still `available`. If someone else claimed it first, the function returns a 409 error and the page shows that the bundle is already claimed.

### Input checks

The function rejects a posted need unless it has a shelter name and a whole-number quantity between 1 and 1000.

## AWS services used

| Service | Why |
| --- | --- |
| AWS Amplify Hosting | Hosts the web page with a public HTTPS address |
| AWS Lambda (Node.js) | Runs the API without managing a server |
| Lambda Function URL | Gives the function a public endpoint with no extra gateway to set up |
| Amazon DynamoDB | Stores bundles and shelter needs; on-demand capacity, so there is nothing to size |

Everything runs in the Asia Pacific (Sydney) region, `ap-southeast-2`, on the AWS Free plan.

## Data model

Details are in [docs/data-model.md](docs/data-model.md).

- **Bundles** table, key `bundleId`: `collectionPoint`, `quantity`, `status` (`available` or `claimed`), `claimedBy`
- **Needs** table, key `needId`: `shelterName`, `item`, `quantity`, `status`

## Repository layout

- `frontend/index.html`: the whole web page
- `backend/index.mjs`: the Lambda function
- `docs/data-model.md`: data model notes

## AI tools used

- **Claude (Anthropic):** step-by-step guidance for setting up the AWS services, help drafting and reviewing the Lambda function, the page and this README, and help debugging Git and deployment steps. I ran, tested and deployed everything myself and chose the idea and scope.

## Built during the event

The repository was created on 17 December 2026 after the event started, and the commit history shows the work from that point.

## Known limitations

- There is no login. Anyone with the link can claim a bundle or post a need, and the name entered is not verified.
- Shelters and collection points are sample data.
- A posted need cannot yet be marked as fulfilled from the page.

## Next steps

- Sign-in for shelters and volunteers
- Mark a need as fulfilled when a bundle is delivered
- Match bundles to nearby shelters by location
- Notifications when a new need is posted