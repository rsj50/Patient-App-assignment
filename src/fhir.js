const FHIR_BASE_URL = "https://hapi.fhir.org/baseR4";

async function fetchFhirSearch(url) {
  const response = await fetch(url);
  const rawResponse = await response.text();

  let body;
  try {
    body = JSON.parse(rawResponse);
  } catch {
    throw new Error(
      `The test server returned a response that was not valid JSON (HTTP ${response.status}).`,
    );
  }

  return {
    status: response.status,
    ok: response.ok,
    rawResponse: JSON.stringify(body, null, 2),
    body,
  };
}

export async function fetchTestPatient() {
  return fetchFhirSearch(`${FHIR_BASE_URL}/Patient?_count=1`);
}

export async function fetchTestMedications(patientId) {
  const encodedPatientId = encodeURIComponent(patientId);
  return fetchFhirSearch(
    `${FHIR_BASE_URL}/MedicationRequest?patient=${encodedPatientId}`,
  );
}
