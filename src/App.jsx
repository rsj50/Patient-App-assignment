import { useState } from "react";
import { fetchTestMedications, fetchTestPatient } from "./fhir.js";
import "./style.css";

function getPatientName(patient) {
  const name = patient.name?.[0];
  if (!name) return "Not listed";

  const parts = [...(name.given ?? []), name.family].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : name.text || "Not listed";
}

function getPatientField(value) {
  return value || "Not listed";
}

function getMedicationName(medicationRequest) {
  const medication = medicationRequest.medicationCodeableConcept;
  const name =
    medication?.text ||
    medication?.coding?.find((coding) => coding.display)?.display ||
    medicationRequest.medicationReference?.display;

  return name || "not listed";
}

function getMedicationStatus(status) {
  if (!status) return "not listed";

  const labels = {
    active: "Active",
    "on-hold": "On hold",
    cancelled: "Canceled",
    completed: "Completed",
    "entered-in-error": "Entered in error",
    stopped: "Stopped",
    draft: "Draft",
    unknown: "Unknown",
  };

  return labels[status] || status;
}

function formatMedicationDate(value) {
  if (!value) return "not listed";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export default function App() {
  const [patient, setPatient] = useState(null);
  const [status, setStatus] = useState(null);
  const [patientRawResponse, setPatientRawResponse] = useState("");
  const [medicationRawResponse, setMedicationRawResponse] = useState("");
  const [medications, setMedications] = useState(null);
  const [medicationError, setMedicationError] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleLoadPatient() {
    setIsLoading(true);
    setError("");
    setPatient(null);
    setStatus(null);
    setPatientRawResponse("");
    setMedicationRawResponse("");
    setMedications(null);
    setMedicationError("");

    try {
      const result = await fetchTestPatient();
      setStatus(result.status);
      setPatientRawResponse(result.rawResponse);

      if (!result.ok) {
        setError(`The test server could not load a patient (HTTP ${result.status}).`);
        return;
      }

      if (!result.body.entry?.length) {
        setError("The test server did not find a patient to show.");
        return;
      }

      const foundPatient = result.body.entry[0]?.resource;
      if (foundPatient?.resourceType !== "Patient") {
        setError("The test server response did not contain a Patient record.");
        return;
      }

      setPatient(foundPatient);

      if (!foundPatient.id) {
        setMedicationError(
          "This sample patient has no ID, so medication records could not be searched.",
        );
        return;
      }

      try {
        const medicationResult = await fetchTestMedications(foundPatient.id);
        setMedicationRawResponse(medicationResult.rawResponse);

        if (!medicationResult.ok) {
          setMedicationError(
            `Medication records could not be loaded (HTTP ${medicationResult.status}).`,
          );
          return;
        }

        if (medicationResult.body.resourceType !== "Bundle") {
          setMedicationError(
            "The test server response did not contain medication search results.",
          );
          return;
        }

        const entries = medicationResult.body.entry || [];
        if (
          entries.some(
            (entry) => entry.resource?.resourceType !== "MedicationRequest",
          )
        ) {
          setMedicationError(
            "The test server response included an item that was not a medication request.",
          );
          return;
        }

        setMedications(entries.map((entry) => entry.resource));
      } catch (requestError) {
        setMedicationError(
          requestError instanceof TypeError
            ? "Could not reach the public test server for medication records. Check your connection and try again."
            : requestError instanceof Error
              ? requestError.message
              : "Medication records could not be loaded. Please try again.",
        );
      }
    } catch (requestError) {
      setError(
        requestError instanceof TypeError
          ? "Could not reach the public test server. Check your connection and try again."
          : requestError instanceof Error
            ? requestError.message
            : "The request failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main>
      <header>
        <p className="eyebrow">Patient data preview</p>
        <h1>View a test patient</h1>
        <p>
          Load one sample record from the public FHIR test server. This is not
          your personal health record. Do not use it to make health decisions.
        </p>
      </header>

      <button type="button" onClick={handleLoadPatient} disabled={isLoading}>
        {isLoading ? "Loading sample..." : "Load a test patient"}
      </button>

      {status !== null && (
        <p className="status" role="status">
          Server response: HTTP {status}
        </p>
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {patient && (
        <section className="patient-card" aria-labelledby="patient-heading">
          <h2 id="patient-heading">Sample patient details</h2>
          <dl>
            <div>
              <dt>Name</dt>
              <dd>{getPatientName(patient)}</dd>
            </div>
            <div>
              <dt>Gender</dt>
              <dd>{getPatientField(patient.gender)}</dd>
            </div>
            <div>
              <dt>Birth date</dt>
              <dd>{getPatientField(patient.birthDate)}</dd>
            </div>
          </dl>
          <p className="note">
            These values come from the sample record. “Not listed” means the
            server did not provide that value.
          </p>
        </section>
      )}

      {patient && (
        <section className="patient-card" aria-labelledby="medications-heading">
          <h2 id="medications-heading">My medications</h2>
          {medicationError ? (
            <p className="error" role="alert">
              {medicationError}
            </p>
          ) : medications === null ? (
            <p role="status">Loading medication records...</p>
          ) : medications.length === 0 ? (
            <p>
              No medication records found. This does not mean you take no
              medicines.
            </p>
          ) : (
            <div className="medication-list">
              {medications.map((medication, index) => (
                <article key={medication.id || `${medication.status}-${index}`}>
                  <h3>{getMedicationName(medication)}</h3>
                  <dl>
                    <div>
                      <dt>Status</dt>
                      <dd>{getMedicationStatus(medication.status)}</dd>
                    </div>
                    <div>
                      <dt>Date</dt>
                      <dd>{formatMedicationDate(medication.authoredOn)}</dd>
                    </div>
                    <div>
                      <dt>Instructions</dt>
                      <dd>
                        {medication.dosageInstruction
                          ?.map((instruction) => instruction.text)
                          .filter(Boolean)
                          .join("; ") || "not listed"}
                      </dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {(patientRawResponse || medicationRawResponse) && (
        <details>
          <summary>View the raw server response</summary>
          {patientRawResponse && (
            <>
              <h3>Patient response</h3>
              <pre>{patientRawResponse}</pre>
            </>
          )}
          {medicationRawResponse && (
            <>
              <h3>Medication response</h3>
              <pre>{medicationRawResponse}</pre>
            </>
          )}
        </details>
      )}
    </main>
  );
}
