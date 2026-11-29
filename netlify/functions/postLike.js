const AWS = require("aws-sdk");

const dynamoDB = new AWS.DynamoDB({
  region: "us-east-1",
  apiVersion: "2012-08-10",
  accessKeyId: process.env.NETLIFY_AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.NETLIFY_AWS_SECRET_ACCESS_KEY,
});

// Async handler: AWS Lambda on Node.js 24+ no longer supports callback-style
// handlers (Runtime.CallbackHandlerDeprecated).
exports.handler = async (event) => {
  const { slug, likes } = JSON.parse(event.body);

  const params = {
    TableName: process.env.DYNAMO_LIKES_TABLE,
    Key: {
      slug: {
        S: slug,
      },
    },
    UpdateExpression: "set likes = :l",
    ExpressionAttributeValues: {
      ":l": {
        N: `${likes}`,
      },
    },
    ReturnValues: "UPDATED_NEW",
  };

  let data;
  try {
    data = await dynamoDB.updateItem(params).promise();
  } catch (err) {
    console.error(err);
    throw err;
  }

  const { likes: updatedLikes } = AWS.DynamoDB.Converter.unmarshall(data.Item);
  return {
    statusCode: 200,
    body: JSON.stringify(updatedLikes),
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Credentials": true,
    },
  };
};
