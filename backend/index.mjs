import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand, UpdateCommand, PutCommand } from "@aws-sdk/lib-dynamodb";

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE = "Bundles";
const NEEDS_TABLE = "Needs";

const json = (statusCode, body) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

export const handler = async (event) => {
  const method = event.requestContext?.http?.method;
  const type = event.queryStringParameters?.type;
  try {
    if (method === "GET") {
      const table = type === "needs" ? NEEDS_TABLE : TABLE;
      const data = await db.send(new ScanCommand({ TableName: table }));
      return json(200, data.Items);
    }

    if (method === "POST") {
      let body;
      try {
        body = JSON.parse(event.body || "{}");
      } catch (e) {
        return json(400, { error: "Request body must be valid JSON" });
      }

      // Shelter posts a new need: POST ...?type=needs
      if (type === "needs") {
        const shelterName = String(body.shelterName || "").trim().slice(0, 80);
        const quantity = Number(body.quantity);
        if (!shelterName || !Number.isInteger(quantity) || quantity < 1 || quantity > 1000) {
          return json(400, { error: "shelterName and a quantity between 1 and 1000 are required" });
        }
        const need = {
          needId: "n" + Date.now(),
          shelterName,
          item: "Blankets",
          quantity,
          status: "open",
        };
        await db.send(new PutCommand({ TableName: NEEDS_TABLE, Item: need }));
        return json(201, need);
      }

      // Volunteer claims a bundle
      const { bundleId, volunteer } = body;
      if (!bundleId || !volunteer) {
        return json(400, { error: "bundleId and volunteer are required" });
      }
      try {
        await db.send(new UpdateCommand({
          TableName: TABLE,
          Key: { bundleId },
          UpdateExpression: "SET #s = :claimed, claimedBy = :v",
          ConditionExpression: "#s = :available",
          ExpressionAttributeNames: { "#s": "status" },
          ExpressionAttributeValues: {
            ":claimed": "claimed",
            ":available": "available",
            ":v": volunteer,
          },
        }));
        return json(200, { message: "Bundle claimed" });
      } catch (e) {
        if (e.name === "ConditionalCheckFailedException") {
          return json(409, { error: "Bundle already claimed or does not exist" });
        }
        throw e;
      }
    }

    return json(405, { error: "Method not allowed" });
  } catch (e) {
    console.error(e);
    return json(500, { error: "Server error" });
  }
};