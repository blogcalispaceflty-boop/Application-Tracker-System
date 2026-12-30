import {
    Field,
    Paper,
    Req,
    SignatureField,
    SignedDateField,
} from '@/components/onboarding-forms/paper';

/**
 * 4444 N. 7TH AVENUE LLC — Memorandum: Property Operation Policy and Guidelines (April 01, 2022).
 * Exact 1-page replica of Melrose PDF #7.
 */
export function MelrosePolicyMemo() {
    return (
        <Paper className="ml-memo">
            <div className="ml-memo-head">
                <h1>4444 N. 7TH AVENUE LLC</h1>
                <p>4444 N. 7TH AVE., PHOENIX, AZ 85013</p>
                <p>TEL# 213-252-4444 / FAX# 213-622-0144</p>
                <h2>MEMORANDUM</h2>
            </div>

            <div className="ml-memo-meta">
                <div>
                    <span>DATE:</span>
                    <span>April 01, 2022</span>
                </div>
                <div>
                    <span>TO:</span>
                    <span>
                        ALL PART TIME RESIDENT MANAGERS (RESIDENT UNIT PROVIDED)
                    </span>
                </div>
                <div>
                    <span>RE:</span>
                    <span>PROPERTY OPERATION POLICY AND GUIDELINES</span>
                </div>
                <div>
                    <span>FROM:</span>
                    <span>4444 N. 7TH AVENUE LLC</span>
                </div>
            </div>

            <div className="ml-memo-rule" />

            <ol className="ml-policy-list">
                <li>
                    ALL part time managers to whom a{' '}
                    <strong>RESIDENT UNIT</strong> has been provided{' '}
                    <strong>HAVE</strong> to accept a{' '}
                    <strong>FULL-TIME</strong> position, either as managers of
                    more than one property, i.e., at least 2 properties but can
                    be more depending on the size of the property,{' '}
                    <strong>and/or any other suitable job</strong> the company
                    offers the employee and for which the employee is qualified,
                    e.g. compliance related or any other administrative work at
                    another property
                </li>
                <li>
                    If a part time manager{' '}
                    <strong>
                        <u>does not want</u>
                    </strong>{' '}
                    a <strong>FULL-TIME</strong> position as explained in
                    Paragraph 1 above, then the <strong>RESIDENT UNIT</strong>{' '}
                    provided to the employee by management must{' '}
                    <strong>be vacated within 30 days.</strong>
                </li>
                <li>
                    If a part time manager does not want a{' '}
                    <strong>FULL-TIME</strong> position as explained in
                    Paragraph 1 above, the part time manager has the option to
                    be a <strong>FLOATING MANAGER</strong>, if the employee is
                    qualified for such a position and if a position is
                    available. A <strong>RESIDENT UNIT</strong> will not be
                    provided to <strong>FLOATING MANAGERS</strong>.
                </li>
                <li>
                    Part time is defined as 30 hours or less per week, and full
                    time is defined as more than 30 hours per week.
                </li>
                <li>
                    At the discretion of the company, this policy may vary based
                    on the property location or the business needs of the
                    company. For instance, the implementation of the policy in
                    the Los Angeles area may be different from the
                    implementation of the policy in the Palmdale area.
                </li>
            </ol>

            <div className="ml-memo-closing">
                <p>Your cooperation is highly appreciated!</p>
                <p>Please acknowledge receipt by signing below.</p>
                <p>
                    All site staff must comply with the policies and procedures
                    as outlined above. Please sign and date below.
                </p>
            </div>

            <div className="ml-memo-sig">
                <div className="ml-memo-sig-row">
                    <span className="ml-memo-sig-lbl">
                        Property Name:
                        <Req name="property_name" />
                    </span>
                    <Field name="property_name" style={{ width: 250 }} />
                </div>
                <div className="ml-memo-sig-row" style={{ marginTop: 14 }}>
                    <span className="ml-memo-sig-lbl">
                        Signature:
                        <Req name="__signature" />
                    </span>
                    <SignatureField style={{ width: 190 }} />
                    <span
                        className="ml-memo-sig-lbl"
                        style={{ marginLeft: 90 }}
                    >
                        Date:
                    </span>
                    <SignedDateField style={{ width: 155 }} />
                </div>
                <div className="ml-memo-sig-row" style={{ marginTop: 14 }}>
                    <span className="ml-memo-sig-lbl">
                        Manager Name:
                        <Req name="print_name" />
                    </span>
                    <Field name="print_name" style={{ width: 185 }} />
                    <span
                        className="ml-memo-sig-lbl"
                        style={{ marginLeft: 62 }}
                    >
                        Date:
                    </span>
                    <SignedDateField style={{ width: 155 }} />
                </div>
            </div>

            <div className="ml-memo-foot">MEMO 4444 N. 7TH AVE. LLC: DS 04/01/22</div>
        </Paper>
    );
}

