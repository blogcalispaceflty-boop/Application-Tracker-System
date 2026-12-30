import {
    Field,
    Paper,
    Req,
    SignatureField,
    SignedDateField,
} from '@/components/onboarding-forms/paper';

/**
 * Driver & Vehicle Information — replica of the paper form. Common to every packet.
 * Driver section = employee portion, Company section = employer (HR) portion.
 */
export function DriverVehicleInformation() {
    return (
        <Paper className="dvi">B
            <h1 className="dvi-title">DRIVER &amp; VEHICLE INFORMATION</h1>
            <div className="dvi-rule" style={{ marginTop: 14 }} />

            <div className="dvi-section">
                DRIVER <span className="dvi-dash">–</span>
            </div>
            <div className="dvi-row" style={{ marginTop: 14 }}>
                <span className="dvi-label">
                    Full Name:
                    <Req name="first_name" />
                </span>
                <div className="dvi-name">
                    <div>
                        <Field name="first_name" maxLength={80} />
                        <span className="dvi-caption">
                            (First)
                            <Req name="first_name" />
                        </span>
                    </div>
                    <div>
                        <Field name="middle_name" maxLength={80} />
                        <span className="dvi-caption">(Middle)</span>
                    </div>
                    <div>
                        <Field name="last_name" maxLength={80} />
                        <span className="dvi-caption">
                            (Last)
                            <Req name="last_name" />
                        </span>
                    </div>
                </div>
            </div>
            <div className="dvi-row" style={{ marginTop: 16 }}>
                <span className="dvi-label">
                    Street Address:
                    <Req name="street_address" />
                </span>
                <Field name="street_address" className="dvi-grow" />
                <span className="dvi-label" style={{ marginLeft: 12 }}>
                    Apt. No. (If any):
                </span>
                <Field name="apt_no" style={{ width: 112 }} maxLength={20} />
            </div>
            <div className="dvi-row">
                <span className="dvi-label">
                    City:
                    <Req name="city" />
                </span>
                <Field name="city" className="dvi-grow" />
                <span className="dvi-label" style={{ marginLeft: 12 }}>
                    State:
                    <Req name="state" />
                </span>
                <Field name="state" style={{ width: 80 }} maxLength={50} />
                <span className="dvi-label" style={{ marginLeft: 12 }}>
                    Zip:
                    <Req name="zip" />
                </span>
                <Field name="zip" style={{ width: 100 }} maxLength={15} />
            </div>
            <div className="dvi-row">
                <span className="dvi-label">
                    Tel./Cellphone No.:
                    <Req name="phone" />
                </span>
                <Field name="phone" type="tel" style={{ width: 160 }} maxLength={30} />
                <span className="dvi-label" style={{ marginLeft: 14 }}>
                    E-Mail:
                    <Req name="email" />
                </span>
                <Field name="email" type="email" className="dvi-grow" />
            </div>
            <div className="dvi-rule" style={{ marginTop: 22 }} />

            <div className="dvi-section" style={{ marginTop: 26 }}>
                VEHICLE <span className="dvi-dash">–</span>
            </div>
            <div className="dvi-row" style={{ marginTop: 14 }}>
                <span className="dvi-label">
                    Year:
                    <Req name="vehicle_year" />
                </span>
                <Field name="vehicle_year" style={{ width: 80 }} maxLength={10} />
                <span className="dvi-label" style={{ marginLeft: 12 }}>
                    Make:
                    <Req name="vehicle_make" />
                </span>
                <Field name="vehicle_make" className="dvi-grow" maxLength={60} />
                <span className="dvi-label" style={{ marginLeft: 12 }}>
                    Model:
                    <Req name="vehicle_model" />
                </span>
                <Field name="vehicle_model" style={{ width: 170 }} maxLength={60} />
            </div>
            <div className="dvi-row">
                <span className="dvi-label">
                    VIN:
                    <Req name="vin" />
                </span>
                <Field name="vin" className="dvi-grow" maxLength={30} />
            </div>
            <div className="dvi-rule" style={{ marginTop: 24 }} />

            <p className="dvi-para" style={{ marginTop: 22 }}>
                I hereby certify that the above information is true and correct.
                Should there by any changes to my personal and/or vehicle
                information, I am to inform Company Management immediately in
                writing or by filling out a new blank copy of this form.
            </p>
            <p className="dvi-para">
                As with all other Company documents pertaining to my engagement, I
                likewise understand that this form and all information herein shall
                be kept in strictest confidence both by the Company and myself.
            </p>

            <div className="dvi-section" style={{ marginTop: 22 }}>
                DRIVER <span className="dvi-dash">–</span>
            </div>
            <div className="dvi-row" style={{ marginTop: 6 }}>
                <span className="dvi-label">
                    Signature:
                    <Req name="__signature" />
                </span>
                <SignatureField style={{ width: 290 }} />
                <span className="dvi-label" style={{ marginLeft: 22 }}>
                    Date:
                </span>
                <SignedDateField style={{ width: 190 }} />
            </div>
            <div className="dvi-row" style={{ marginTop: 10 }}>
                <span className="dvi-label">
                    Print Name:
                    <Req name="print_name" />
                </span>
                <Field name="print_name" style={{ width: 300 }} />
            </div>
            <div className="dvi-rule" style={{ marginTop: 18 }} />

            <div className="dvi-section" style={{ marginTop: 22 }}>
                COMPANY <span className="dvi-dash">–</span>
            </div>
            <div className="dvi-row" style={{ marginTop: 6 }}>
                <span className="dvi-label">
                    Signature:
                    <Req name="__signature" party="employer" />
                </span>
                <SignatureField party="employer" style={{ width: 300 }} />
                <span className="dvi-label" style={{ marginLeft: 12 }}>
                    Date:
                </span>
                <SignedDateField party="employer" style={{ width: 200 }} />
            </div>
            <div className="dvi-row" style={{ marginTop: 10 }}>
                <span className="dvi-label">
                    Print Name:
                    <Req name="print_name" party="employer" />
                </span>
                <Field name="print_name" party="employer" style={{ width: 306 }} />
            </div>
            <div className="dvi-row" style={{ marginTop: 10 }}>
                <span className="dvi-label">
                    Title:
                    <Req name="title" party="employer" />
                </span>
                <Field
                    name="title"
                    party="employer"
                    style={{ width: 304, marginLeft: 48 }}
                    maxLength={100}
                />
            </div>
            <div className="dvi-row" style={{ marginTop: 16 }}>
                <span className="dvi-label dvi-underline">Additional Notes:</span>
                <Field
                    name="additional_notes"
                    party="employer"
                    className="dvi-grow"
                    maxLength={500}
                />
            </div>
            <div className="dvi-row" style={{ marginTop: 14 }}>
                <span className="ob-line dvi-grow" />
            </div>
        </Paper>
    );
}

