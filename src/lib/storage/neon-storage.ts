import "server-only";

import { S3Client } from "@aws-sdk/client-s3";

export const MEDIA_PRIVATE_BUCKET = "mapiap-private-documents";
export const MEDIA_PUBLIC_BUCKET = "mapiap-public-media";

// Explicit non-production allowlist for B04. Production requires a separate,
// approved rollout with a reviewed change to this guard.
const B04_ALLOWED_BRANCHES = new Set([
  "br-tiny-lab-bgnhrra9",
  "br-morning-waterfall-bgaag1y2",
]);

export function getNeonStorage() {
  const branch = process.env.MAPIAP_STORAGE_NEON_BRANCH_ID;
  const endpoint = process.env.MAPIAP_STORAGE_ENDPOINT;
  const region = process.env.MAPIAP_STORAGE_REGION;
  const accessKeyId = process.env.MAPIAP_STORAGE_ACCESS_KEY_ID;
  const secretAccessKey = process.env.MAPIAP_STORAGE_SECRET_ACCESS_KEY;

  if (
    !branch ||
    !B04_ALLOWED_BRANCHES.has(branch) ||
    !endpoint ||
    !region ||
    !accessKeyId ||
    !secretAccessKey
  )
    return null;

  try {
    const url = new URL(endpoint);
    if (
      url.protocol !== "https:" ||
      url.port ||
      url.search ||
      url.pathname !== "/" ||
      url.username ||
      url.password ||
      url.hash ||
      url.hostname !==
        process.env.MAPIAP_STORAGE_NEON_BRANCH_ID +
          ".storage.c-9.eu-central-1.aws.neon.tech" ||
      region !== "eu-central-1"
    )
      return null;
  } catch {
    return null;
  }

  return {
    branch,
    endpoint,
    client: new S3Client({
      region,
      endpoint,
      forcePathStyle: true,
      credentials: { accessKeyId, secretAccessKey },
      requestChecksumCalculation: "WHEN_REQUIRED",
    }),
  };
}

export function getPublicMediaUrl(storageEndpoint: string, key: string) {
  const segments = key.split("/");
  if (
    !segments.length ||
    segments.some((segment) => !/^[a-zA-Z0-9._-]+$/.test(segment))
  ) {
    throw new Error("INVALID_PUBLIC_OBJECT_KEY");
  }
  return (
    storageEndpoint.replace(/\/$/, "") +
    "/" +
    MEDIA_PUBLIC_BUCKET +
    "/" +
    segments.map(encodeURIComponent).join("/")
  );
}
