import {
    CheckBox,
    Field,
    FieldError,
    Paper,
    Req,
    SignatureField,
    SignedDateField,
    readValue,
    useDocumentForm,
} from '@/components/onboarding-forms/paper';

function TinBoxes({
    name,
    groups,
    placeholder,
}: {
    name: 'ssn' | 'ein';
    groups: number[];
    placeholder: string;
}) {
    const ctx = useDocumentForm();
    const raw = readValue(ctx.employeeData, name).replace(/\D/g, '');
    const isEditable = ctx.editable.employee;
    const error = ctx.errors[`data.${name}`];
    const total = groups.reduce((a, b) => a + b, 0);

    const handleChange = (nextRaw: string) => {
        const digits = nextRaw.replace(/\D/g, '').slice(0, total);
        let formatted = digits;
        if (name === 'ssn') {
            if (digits.length > 5) {
                formatted = `${digits.slice(0, 3)}-${digits.slice(3, 5)}-${digits.slice(5)}`;
            } else if (digits.length > 3) {
                formatted = `${digits.slice(0, 3)}-${digits.slice(3)}`;
            }
        } else if (digits.length > 2) {
            formatted = `${digits.slice(0, 2)}-${digits.slice(2)}`;
        }
        ctx.setValue('employee', name, formatted);
    };

    let offset = 0;

    return (
        <div className="w9-tin-wrap">
            <div className={`w9-tin-boxes ${error ? 'w9-tin-error' : ''}`}>
                {groups.map((count, gIdx) => {
                    const start = offset;
                    offset += count;
                    return (
                        <div className="w9-tin-group" key={gIdx}>
                            {gIdx > 0 && <span className="w9-tin-dash">–</span>}
                            {Array.from({ length: count }).map((_, idx) => (
                                <span className="w9-tin-cell" key={idx}>
                                    {raw[start + idx] ?? ''}
                                </span>
                            ))}
                        </div>
                    );
                })}
                {isEditable && (
                    <input
                        data-ob-field={`employee:${name}`}
                        type="text"
                        inputMode="numeric"
                        value={readValue(ctx.employeeData, name)}
                        onChange={(e) => handleChange(e.target.value)}
                        placeholder={placeholder}
                        aria-label={
                            name === 'ssn'
                                ? 'Social security number'
                                : 'Employer identification number'
                        }
                        className="w9-tin-overlay"
                    />
                )}
            </div>
            {isEditable && error && (
                <span className="ob-group-err" role="alert">
                    {error}
                </span>
            )}
        </div>
    );
}

/**
 * IRS Form W-9 (Rev. October 2018) — Request for Taxpayer Identification Number and Certification.
 * Common form reused across Melrose (Manager & Maintenance) and all Independent Contractor packets.
 */
export function FormW9() {
    return (
        <Paper className="w9">
            {/* TOP IRS HEADER */}
            <div className="w9-header">
                <div className="w9-head-left">
                    <div className="w9-form-num">
                        <span>Form</span> <strong>W-9</strong>
                    </div>
                    <div className="w9-rev">(Rev. October 2018)</div>
                    <div className="w9-dept">
                        Department of the Treasury
                        <br />
                        Internal Revenue Service
                    </div>
                </div>
                <div className="w9-head-mid">
                    <h1>
                        Request for Taxpayer
                        <br />
                        Identification Number and Certification
                    </h1>
                    <p>
                        ▶ Go to <em>www.irs.gov/FormW9</em> for instructions and
                        the latest information.
                    </p>
                </div>
                <div className="w9-head-right">
                    Give Form to the requester. Do not send to the IRS.
                </div>
            </div>

            {/* MAIN GRID (Vertical sidebar + Lines 1-7) */}
            <div className="w9-body-grid">
                <div className="w9-side-note">
                    <span>
                        <strong>Print or type.</strong>
                        <br />
                        See <strong>Specific Instructions</strong> on page 3.
                    </span>
                </div>

                <div className="w9-fields">
                    {/* Line 1 */}
                    <div className="w9-cell">
                        <div className="w9-lbl">
                            <strong>1</strong> Name (as shown on your income tax
                            return). Name is required on this line; do not leave
                            this line blank.
                            <Req name="name" />
                        </div>
                        <Field name="name" bare style={{ width: '100%' }} />
                    </div>

                    {/* Line 2 */}
                    <div className="w9-cell">
                        <div className="w9-lbl">
                            <strong>2</strong> Business name/disregarded entity
                            name, if different from above
                        </div>
                        <Field
                            name="business_name"
                            bare
                            style={{ width: '100%' }}
                        />
                    </div>

                    {/* Lines 3 & 4 */}
                    <div className="w9-split-34">
                        <div className="w9-cell w9-line3">
                            <div className="w9-lbl">
                                <strong>3</strong> Check appropriate box for
                                federal tax classification of the person whose
                                name is entered on line 1. Check only{' '}
                                <strong>one</strong> of the following seven
                                boxes.
                                <Req name="tax_classification" />
                            </div>
                            <div className="w9-class-row">
                                <CheckBox
                                    name="tax_classification"
                                    value="individual"
                                    label={
                                        <span>
                                            Individual/sole proprietor or
                                            <br />
                                            single-member LLC
                                        </span>
                                    }
                                />
                                <CheckBox
                                    name="tax_classification"
                                    value="c_corp"
                                    label="C Corporation"
                                />
                                <CheckBox
                                    name="tax_classification"
                                    value="s_corp"
                                    label="S Corporation"
                                />
                                <CheckBox
                                    name="tax_classification"
                                    value="partnership"
                                    label="Partnership"
                                />
                                <CheckBox
                                    name="tax_classification"
                                    value="trust_estate"
                                    label="Trust/estate"
                                />
                            </div>

                            <div className="w9-llc-row">
                                <CheckBox
                                    name="tax_classification"
                                    value="llc"
                                    label="Limited liability company. Enter the tax classification (C=C corporation, S=S corporation, P=Partnership) ▶"
                                />
                                <Field
                                    name="llc_tax_code"
                                    align="center"
                                    maxLength={1}
                                    style={{ width: 28 }}
                                />
                                <Req name="llc_tax_code" />
                            </div>
                            <p className="w9-note">
                                <strong>Note:</strong> Check the appropriate box
                                in the line above for the tax classification of
                                the single-member owner. Do not check LLC if the
                                LLC is classified as a single-member LLC that is
                                disregarded from the owner unless the owner of
                                the LLC is another LLC that is{' '}
                                <strong>not</strong> disregarded from the owner
                                for U.S. federal tax purposes. Otherwise, a
                                single-member LLC that is disregarded from the
                                owner should check the appropriate box for the
                                tax classification of its owner.
                            </p>
                            <div className="w9-other-row">
                                <CheckBox
                                    name="tax_classification"
                                    value="other"
                                    label="Other (see instructions) ▶"
                                />
                                <Field
                                    name="other_classification"
                                    style={{ flex: 1 }}
                                    maxLength={80}
                                />
                                <Req name="other_classification" />
                            </div>
                            <FieldError name="tax_classification" />
                        </div>

                        <div className="w9-cell w9-line4">
                            <div className="w9-lbl">
                                <strong>4</strong> Exemptions (codes apply only
                                to certain entities, not individuals; see
                                instructions on page 3):
                            </div>
                            <div className="w9-exempt-row">
                                <span>Exempt payee code (if any)</span>
                                <Field
                                    name="exempt_payee_code"
                                    maxLength={20}
                                    style={{ width: 46 }}
                                />
                            </div>
                            <div className="w9-exempt-row" style={{ marginTop: 12 }}>
                                <span>
                                    Exemption from FATCA reporting code (if any)
                                </span>
                                <Field
                                    name="fatca_code"
                                    maxLength={20}
                                    style={{ width: 46 }}
                                />
                            </div>
                            <div className="w9-fatca-note">
                                (Applies to accounts maintained outside the U.S.)
                            </div>
                        </div>
                    </div>

                    {/* Lines 5, 6 & Requester */}
                    <div className="w9-split-56">
                        <div className="w9-left-56">
                            <div className="w9-cell">
                                <div className="w9-lbl">
                                    <strong>5</strong> Address (number, street,
                                    and apt. or suite no.) See instructions.
                                    <Req name="address" />
                                </div>
                                <Field
                                    name="address"
                                    bare
                                    style={{ width: '100%' }}
                                />
                            </div>
                            <div className="w9-cell">
                                <div className="w9-lbl">
                                    <strong>6</strong> City, state, and ZIP code
                                    <Req name="city_state_zip" />
                                </div>
                                <Field
                                    name="city_state_zip"
                                    bare
                                    style={{ width: '100%' }}
                                />
                            </div>
                        </div>
                        <div className="w9-cell w9-requester">
                            <div className="w9-lbl">
                                Requester’s name and address (optional)
                            </div>
                            <Field
                                name="requester_info"
                                bare
                                maxLength={250}
                                style={{ width: '100%' }}
                            />
                        </div>
                    </div>

                    {/* Line 7 */}
                    <div className="w9-cell" style={{ borderBottom: 0 }}>
                        <div className="w9-lbl">
                            <strong>7</strong> List account number(s) here
                            (optional)
                        </div>
                        <Field
                            name="account_numbers"
                            bare
                            style={{ width: '100%' }}
                        />
                    </div>
                </div>
            </div>

            {/* PART I: TIN */}
            <div className="w9-part-bar">
                <span className="w9-part-tag">Part I</span>
                <span className="w9-part-title">
                    Taxpayer Identification Number (TIN)
                </span>
            </div>
            <div className="w9-part1">
                <div className="w9-part1-text">
                    <p>
                        Enter your TIN in the appropriate box. The TIN provided
                        must match the name given on line 1 to avoid backup
                        withholding. For individuals, this is generally your
                        social security number (SSN). However, for a resident
                        alien, sole proprietor, or disregarded entity, see the
                        instructions for Part I, later. For other entities, it
                        is your employer identification number (EIN). If you do
                        not have a number, see <em>How to get a TIN</em>, later.
                    </p>
                    <p style={{ marginTop: 6 }}>
                        <strong>Note:</strong> If the account is in more than
                        one name, see the instructions for line 1. Also see{' '}
                        <em>What Name and Number To Give the Requester</em> for
                        guidelines on whose number to enter.
                    </p>
                </div>
                <div className="w9-part1-tins">
                    <div className="w9-tin-label">
                        Social security number
                        <Req name="ssn" />
                    </div>
                    <TinBoxes
                        name="ssn"
                        groups={[3, 2, 4]}
                        placeholder="###-##-####"
                    />
                    <div className="w9-tin-or">or</div>
                    <div className="w9-tin-label">
                        Employer identification number
                        <Req name="ein" />
                    </div>
                    <TinBoxes
                        name="ein"
                        groups={[2, 7]}
                        placeholder="##-#######"
                    />
                </div>
            </div>

            {/* PART II: CERTIFICATION */}
            <div className="w9-part-bar">
                <span className="w9-part-tag">Part II</span>
                <span className="w9-part-title">Certification</span>
            </div>
            <div className="w9-cert">
                <p>Under penalties of perjury, I certify that:</p>
                <ol>
                    <li>
                        The number shown on this form is my correct taxpayer
                        identification number (or I am waiting for a number to
                        be issued to me); and
                    </li>
                    <li>
                        I am not subject to backup withholding because: (a) I am
                        exempt from backup withholding, or (b) I have not been
                        notified by the Internal Revenue Service (IRS) that I am
                        subject to backup withholding as a result of a failure
                        to report all interest or dividends, or (c) the IRS has
                        notified me that I am no longer subject to backup
                        withholding; and
                    </li>
                    <li>
                        I am a U.S. citizen or other U.S. person (defined
                        below); and
                    </li>
                    <li>
                        The FATCA code(s) entered on this form (if any)
                        indicating that I am exempt from FATCA reporting is
                        correct.
                    </li>
                </ol>
                <p className="w9-cert-inst">
                    <strong>Certification instructions.</strong> You must cross
                    out item 2 above if you have been notified by the IRS that
                    you are currently subject to backup withholding because you
                    have failed to report all interest and dividends on your tax
                    return. For real estate transactions, item 2 does not apply.
                    For mortgage interest paid, acquisition or abandonment of
                    secured property, cancellation of debt, contributions to an
                    individual retirement arrangement (IRA), and generally,
                    payments other than interest and dividends, you are not
                    required to sign the certification, but you must provide
                    your correct TIN. See the instructions for Part II, later.
                </p>
            </div>

            {/* SIGN HERE */}
            <div className="w9-sign-bar">
                <div className="w9-sign-here">
                    Sign
                    <br />
                    Here
                </div>
                <div className="w9-sign-lbl">
                    Signature of
                    <br />
                    U.S. person ▶<Req name="__signature" />
                </div>
                <div className="w9-sign-area">
                    <SignatureField
                        className="ob-line-bare"
                        style={{ width: '100%' }}
                    />
                </div>
                <div className="w9-sign-date-lbl">Date ▶</div>
                <div className="w9-sign-date">
                    <SignedDateField
                        className="ob-line-bare"
                        style={{ width: '100%' }}
                    />
                </div>
            </div>

            {/* GENERAL INSTRUCTIONS */}
            <div className="w9-inst-grid">
                <div>
                    <h3>General Instructions</h3>
                    <p>
                        Section references are to the Internal Revenue Code
                        unless otherwise noted.
                    </p>
                    <p>
                        <strong>Future developments.</strong> For the latest
                        information about developments related to Form W-9 and
                        its instructions, such as legislation enacted after they
                        were published, go to <em>www.irs.gov/FormW9</em>.
                    </p>
                    <h4>Purpose of Form</h4>
                    <p>
                        An individual or entity (Form W-9 requester) who is
                        required to file an information return with the IRS must
                        obtain your correct taxpayer identification number (TIN)
                        which may be your social security number (SSN),
                        individual taxpayer identification number (ITIN),
                        adoption taxpayer identification number (ATIN), or
                        employer identification number (EIN), to report on an
                        information return the amount paid to you, or other
                        amount reportable on an information return. Examples of
                        information returns include, but are not limited to, the
                        following.
                    </p>
                    <p>• Form 1099-INT (interest earned or paid)</p>
                </div>
                <div>
                    <p>
                        • Form 1099-DIV (dividends, including those from stocks
                        or mutual funds)
                    </p>
                    <p>
                        • Form 1099-MISC (various types of income, prizes,
                        awards, or gross proceeds)
                    </p>
                    <p>
                        • Form 1099-B (stock or mutual fund sales and certain
                        other transactions by brokers)
                    </p>
                    <p>• Form 1099-S (proceeds from real estate transactions)</p>
                    <p>
                        • Form 1099-K (merchant card and third party network
                        transactions)
                    </p>
                    <p>
                        • Form 1098 (home mortgage interest), 1098-E (student
                        loan interest), 1098-T (tuition)
                    </p>
                    <p>• Form 1099-C (canceled debt)</p>
                    <p>
                        • Form 1099-A (acquisition or abandonment of secured
                        property)
                    </p>
                    <p style={{ marginTop: 4 }}>
                        Use Form W-9 only if you are a U.S. person (including a
                        resident alien), to provide your correct TIN.
                    </p>
                    <p style={{ marginTop: 4 }}>
                        <em>
                            If you do not return Form W-9 to the requester with
                            a TIN, you might be subject to backup withholding.
                            See What is backup withholding, later.
                        </em>
                    </p>
                </div>
            </div>

            <div className="w9-foot">
                <span>Cat. No. 10231X</span>
                <span>
                    Form <strong>W-9</strong> (Rev. 10-2018)
                </span>
            </div>
        </Paper>
    );
}

