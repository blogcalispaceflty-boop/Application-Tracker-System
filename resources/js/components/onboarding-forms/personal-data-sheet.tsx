import {
    CheckBox,
    Field,
    FieldError,
    Paper,
    Req,
    SignatureField,
    SignedDateField,
} from '@/components/onboarding-forms/paper';

/**
 * Personal Data Sheet — replica of the paper form used in every onboarding packet
 * (EE & IC versions are identical). Common form: built once, reused by every position.
 */
export function PersonalDataSheet() {
    return (
        <Paper className="pds">
            <div className="pds-banner">
                <span>Personal Data Sheet</span>
            </div>

            <div className="pds-box">
                <div className="pds-print">(PLEASE PRINT CLEARLY)</div>
                <div className="pds-row" style={{ marginTop: 0 }}>
                    <span className="pds-label" style={{ width: 150 }}>
                        Name of Worksite
                    </span>
                    <span className="pds-label" style={{ width: 18 }}>
                        :
                    </span>
                    <Field name="worksite_name" className="pds-grow" />
                </div>
                <div className="pds-row">
                    <span className="pds-label">
                        Name: (First, Middle Initial, Last):
                        <Req name="full_name" />
                    </span>
                    <Field
                        name="full_name"
                        className="pds-grow"
                        style={{ marginRight: 54 }}
                    />
                </div>
                <div className="pds-row">
                    <div className="pds-col-left pds-inline">
                        <span className="pds-label">
                            Social Security Number:
                            <Req name="ssn" />
                        </span>
                        <Field
                            name="ssn"
                            className="pds-grow"
                            maxLength={11}
                            placeholder="###-##-####"
                        />
                    </div>
                    <div className="pds-col-right pds-inline">
                        <span className="pds-label">
                            Birth Date:
                            <Req name="birth_date" />
                        </span>
                        <Field name="birth_date" type="date" className="pds-grow" />
                    </div>
                </div>

                <div className="pds-two">
                    {/* LEFT: Contact Information */}
                    <div className="pds-col-left">
                        <div className="pds-h1" style={{ marginTop: 22 }}>
                            Contact Information
                        </div>
                        <div className="pds-h2">Home Address</div>
                        <LabeledLine label="Street 1:" name="street_1" />
                        <LabeledLine label="Street 2:" name="street_2" />
                        <LabeledLine label="City:" name="city" />
                        <LabeledLine label="County:" name="county" />
                        <div className="pds-row">
                            <span className="pds-label">
                                State:
                                <Req name="state" />
                            </span>
                            <Field name="state" style={{ width: 112 }} />
                            <span className="pds-label" style={{ marginLeft: 10 }}>
                                Zip:
                                <Req name="zip" />
                            </span>
                            <Field name="zip" className="pds-grow" maxLength={15} />
                        </div>

                        <div className="pds-h2" style={{ marginTop: 44 }}>
                            Electronic Contact Information
                        </div>
                        <LabeledLine label="Home Email:" name="home_email" type="email" />
                        <LabeledLine
                            label="Business Emai:"
                            name="business_email"
                            type="email"
                        />

                        <div className="pds-h2" style={{ marginTop: 26 }}>
                            Phone
                        </div>
                        <LabeledLine label="Primary Phone:" name="primary_phone" type="tel" />
                        <LabeledLine
                            label="Secondary Phone:"
                            name="secondary_phone"
                            type="tel"
                        />
                        <LabeledLine label="Work-in State:" name="work_in_state" />
                    </div>

                    {/* RIGHT: local taxes + demographics */}
                    <div className="pds-col-right">
                        <div className="pds-text" style={{ marginTop: 26 }}>
                            Are you subject to any city or local income taxes?
                            <Req name="local_taxes" />{' '}
                            <CheckBox name="local_taxes" value="yes" label="Yes" />{' '}
                            <CheckBox
                                name="local_taxes"
                                value="no"
                                label="No"
                                className="pds-ml"
                            />
                        </div>
                        <FieldError name="local_taxes" />
                        <div className="pds-text">
                            If so, please provide the city and/or locales below:
                        </div>
                        <div className="pds-locales-head">
                            <span>Lived-in</span>
                            <span>Worked-in</span>
                        </div>
                        {[0, 1, 2, 3].map((index) => (
                            <div className="pds-locales-row" key={index}>
                                <Field name={`lived_in.${index}`} maxLength={100} />
                                <Field name={`worked_in.${index}`} maxLength={100} />
                            </div>
                        ))}

                        <div className="pds-framed" style={{ marginTop: 44 }}>
                            <div className="pds-inline">
                                <span className="pds-label">
                                    Gender:
                                    <Req name="gender" />
                                </span>
                                <CheckBox
                                    name="gender"
                                    value="male"
                                    label="Male"
                                    className="pds-ml-lg"
                                />
                                <CheckBox
                                    name="gender"
                                    value="female"
                                    label="Female"
                                    className="pds-ml-xl"
                                />
                            </div>
                            <FieldError name="gender" />
                        </div>

                        <div className="pds-row" style={{ marginTop: 18 }}>
                            <span className="pds-label" style={{ width: 92 }}>
                                Maiden Name
                            </span>
                            <Field name="maiden_name" className="pds-grow" />
                        </div>

                        <div className="pds-framed" style={{ marginTop: 16 }}>
                            <div className="pds-marital">
                                <span className="pds-label">
                                    Marital Status:
                                    <Req name="marital_status" />
                                </span>
                                <div className="pds-marital-grid">
                                    <CheckBox name="marital_status" value="single" label="Single" />
                                    <CheckBox name="marital_status" value="married" label="Married" />
                                    <CheckBox name="marital_status" value="divorced" label="Divorced" />
                                    <CheckBox name="marital_status" value="widowed" label="Widowed" />
                                    <CheckBox
                                        name="marital_status"
                                        value="common_law"
                                        label="Common-Law"
                                    />
                                </div>
                            </div>
                            <FieldError name="marital_status" />
                        </div>

                        <div className="pds-framed" style={{ marginTop: 10 }}>
                            <div className="pds-inline" style={{ justifyContent: 'space-between' }}>
                                <span className="pds-label">
                                    Ethnic Group:
                                    <Req name="hispanic_latino" />
                                </span>
                                <span className="pds-text">Are you Hispanic or Latino?</span>
                                <CheckBox name="hispanic_latino" value="yes" label="Yes" />
                                <CheckBox name="hispanic_latino" value="no" label="No" />
                            </div>
                            <FieldError name="hispanic_latino" />
                            <div className="pds-text" style={{ marginTop: 10 }}>
                                If not Hispanic or Latino, please indicate below:
                                <Req name="race" />
                            </div>
                            <div className="pds-race-grid">
                                <CheckBox name="race" value="white" label="White" />
                                <CheckBox
                                    name="race"
                                    value="black"
                                    label="Black or African American"
                                />
                                <CheckBox name="race" value="asian" label="Asian" />
                                <CheckBox
                                    name="race"
                                    value="american_indian"
                                    label="American Indian/Alaska Native"
                                />
                                <CheckBox
                                    name="race"
                                    value="two_or_more"
                                    label="Two or more races"
                                    labelClassName="pds-small"
                                />
                                <CheckBox
                                    name="race"
                                    value="pacific_islander"
                                    label="Native Hawaiian or other Pacific Islander"
                                />
                            </div>
                            <FieldError name="race" />
                        </div>
                    </div>
                </div>

                <div className="pds-h1" style={{ marginTop: 22 }}>
                    Emergency Contact Information
                </div>
                <div className="pds-two" style={{ marginTop: 0 }}>
                    <div className="pds-col-left">
                        <div className="pds-text" style={{ marginTop: 2 }}>
                            Contact #1
                        </div>
                        <LabeledLine label="Name:" name="emergency_1_name" />
                        <LabeledLine
                            label="Primary Phone:"
                            name="emergency_1_primary_phone"
                            type="tel"
                        />
                        <LabeledLine
                            label="Secondary Phone:"
                            name="emergency_1_secondary_phone"
                            type="tel"
                        />
                        <LabeledLine
                            label="Relationship:"
                            name="emergency_1_relationship"
                        />
                    </div>
                    <div className="pds-col-right">
                        <div className="pds-text" style={{ marginTop: 2 }}>
                            Contact #2
                        </div>
                        <LabeledLine label="Name:" name="emergency_2_name" />
                        <LabeledLine
                            label="Primary Phone:"
                            name="emergency_2_primary_phone"
                            type="tel"
                        />
                        <LabeledLine
                            label="Secondary Phone:"
                            name="emergency_2_secondary_phone"
                            type="tel"
                        />
                        <LabeledLine
                            label="Relationship:"
                            name="emergency_2_relationship"
                        />
                    </div>
                </div>

                <div className="pds-row" style={{ marginTop: 30 }}>
                    <span className="pds-label">Notes to TotalSource:</span>
                    <Field name="notes" className="pds-grow" maxLength={500} />
                </div>
                <div className="pds-row" style={{ marginTop: 10 }}>
                    <span className="ob-line pds-grow" />
                </div>

                <div className="pds-sign-box">
                    <span className="pds-label">
                        Authorized Client Signature:
                        <Req name="__signature" />
                    </span>
                    <SignatureField style={{ width: 250 }} />
                    <span className="pds-label" style={{ marginLeft: 8 }}>
                        Date:
                    </span>
                    <SignedDateField className="pds-grow" />
                </div>
            </div>
        </Paper>
    );
}

function LabeledLine({
    label,
    name,
    type = 'text',
}: {
    label: string;
    name: string;
    type?: 'text' | 'email' | 'tel';
}) {
    return (
        <div className="pds-row">
            <span className="pds-label">
                {label}
                <Req name={name} />
            </span>
            <Field name={name} type={type} className="pds-grow" />
        </div>
    );
}

