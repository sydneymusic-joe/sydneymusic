// Backup DatoCMS records to S3
//
// expected ENV variables
// DATOCMS_BACKUP_CMA_TOKEN
//
// S3_REGION
// S3_ACCESS_KEY_ID
// S3_SECRET_KEY
// S3_BUCKET

import { schedule } from '@netlify/functions'
import { buildClient as buildDatoClient } from '@datocms/cma-client-node'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'

const dato_types = [
	'venue',
	'author',
	'event',
	'link',
	'article',
	'embed_video_model',
	'embed_tweet_model',
	'performers_model',
	'emailnewsletter',
	'link_in_bio',
	'internal_link',
	'job',
]

const MAX_DATO_RECORDS = 500

const dato = buildDatoClient({
	apiToken: process.env.DATOCMS_BACKUP_CMA_TOKEN,
	environment: "main",
})

const s3client = new S3Client({
	region: process.env.S3_REGION,
	credentials: {
		accessKeyId: process.env.S3_ACCESS_KEY_ID,
		secretAccessKey: process.env.S3_SECRET_KEY,
	}
})

async function backup_all_records(runStart) {
	var addRecords = { records: [] }
	var numOfType = {}

	for(let type of dato_types) {
		numOfType[type] = 0
		for await (const record of dato.items.listPagedIterator(
				{
					filter: {
						type: type,
						fields: {
							_updated_at: { lte: runStart.toISOString() }
						}
					},
					order_by: "_updated_at_ASC",
				},
				{ perPage: MAX_DATO_RECORDS }
			)) {
			addRecords.records.push(record)
			numOfType[type]++
		}
		console.log("retrieved ", numOfType[type], type)
	}

	if(addRecords.records.length > 0) {
		const fileData = JSON.stringify(addRecords, null, 2)
		const fileName = `fullDump-${runStart.toISOString()}.json`

		try {
			const resp = await s3client.send(new PutObjectCommand({
				Bucket: process.env.S3_BUCKET,
				Key: fileName,
				Body: fileData,
				ContentType: 'text/json',
			}))

			console.log("S3 Upload Success: ", fileName, resp.$metadata.httpStatusCode)
		} catch {
			console.log("error uploading to S3")
		}
	}
}

export const handler = schedule('@daily', async () => {
	await backup_all_records(new Date())
	return {
		statusCode: 200
	}
})
