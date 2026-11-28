import { Banner } from "@/components/Bits";
import EnquiryForm from "@/components/EnquiryForm";
import { school } from "@/lib/site";

export const metadata = { title: "Admission Enquiry" };

export default function Admission() {
  return (
    <>
      <Banner title="Admissions" image="/images/primary-classroom.jpg" crumb="Admission Enquiry" />
      <section className="section alt">
        <div className="wrap admission-layout">
          <div>
            <span className="eyebrow">Session {school.admissionSession}</span>
            <h2 className="h2">Admission Process</h2>
            <div className="rule left" />
            <ol className="steps">
              <li><h4>Submit Enquiry</h4><p>Fill in the online enquiry form, or visit the school office.</p></li>
              <li><h4>Get a Call Back</h4><p>Our admission team contacts you to answer questions and fix a visit.</p></li>
              <li><h4>Campus Visit &amp; Interaction</h4><p>Visit the campus and meet our teachers. An interaction or assessment may be held, depending on the class.</p></li>
              <li><h4>Documents &amp; Fee</h4><p>Submit the admission form with documents and complete the fee formalities.</p></li>
            </ol>
            <div className="info-box">
              <h4>📄 Documents usually required</h4>
              <ul>
                <li>Birth certificate of the student</li>
                <li>Aadhaar card of student and parents</li>
                <li>Recent passport-size photographs</li>
                <li>Transfer certificate &amp; previous report card (Class 2 onwards)</li>
              </ul>
            </div>
          </div>
          <div id="enquiry" style={{ scrollMarginTop: 110 }}>
            <EnquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}
