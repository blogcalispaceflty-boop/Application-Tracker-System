import { useState } from 'react';
import type { ReactNode } from 'react';
import {
    Field,
    Paper,
    Req,
    SignatureField,
    SignedDateField,
    useDocumentForm,
} from '@/components/onboarding-forms/paper';

function MemoItem({
    num,
    children,
}: {
    num: number;
    children: ReactNode;
}) {
    return (
        <div className="ml-ym-item">
            <span className="ml-ym-num">{num}.</span>
            <div className="ml-ym-body">
                <Field
                    name={`initials.${num - 1}`}
                    align="center"
                    maxLength={6}
                    style={{ width: 42, marginRight: 6 }}
                />
                {children}
            </div>
        </div>
    );
}

function MemoFooter() {
    return (
        <div className="ml-memo-foot">
            MEMO 4444 N. 7<sup>TH</sup> AVE: HS 01/01/2026
        </div>
    );
}

/**
 * 4444 N. 7TH AVENUE LLC — Yearly Memorandum (January 1, 2026 · 48 items across 7 pages).
 * Exact replica of Melrose PDF #6.
 */
export function MelroseYearlyMemo() {
    const ctx = useDocumentForm();
    const [quickInitials, setQuickInitials] = useState('');

    const applyAllInitials = () => {
        const clean = quickInitials.trim().toUpperCase().slice(0, 6);
        if (!clean) {
            return;
        }
        for (let i = 0; i < 48; i++) {
            ctx.setValue('employee', `initials.${i}`, clean);
        }
    };

    return (
        <>
            {ctx.editable.employee && (
                <div className="ob-no-print mx-auto mb-3 flex max-w-[816px] flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs shadow-xs">
                    <span className="font-semibold text-slate-700">
                        Quick Initials Helper: enter your initials to pre-fill
                        all 48 policy items at once.
                    </span>
                    <div className="flex items-center gap-2">
                        <input
                            type="text"
                            maxLength={6}
                            value={quickInitials}
                            onChange={(e) => setQuickInitials(e.target.value)}
                            placeholder="e.g. JD"
                            className="h-8 w-24 rounded-lg border border-slate-300 px-2.5 text-center font-bold uppercase focus:border-sky-500 focus:outline-none"
                        />
                        <button
                            type="button"
                            disabled={!quickInitials.trim()}
                            onClick={applyAllInitials}
                            className="h-8 rounded-lg bg-[#0b2545] px-3 text-xs font-bold text-white hover:bg-[#133863] disabled:opacity-40"
                        >
                            Apply to All 48
                        </button>
                    </div>
                </div>
            )}

            {/* PAGE 1 */}
            <Paper className="ml-memo" showCertificate={false}>
                <div className="ml-memo-head">
                    <h1>4444 N. 7TH AVENUE LLC</h1>
                    <p>4444 N. 7TH AVE., PHOENIX, AZ 85013</p>
                    <p>TEL# 213-252-4444 / FAX# 213-622-0144</p>
                    <h2>MEMORANDUM</h2>
                </div>

                <div className="ml-memo-meta">
                    <div>
                        <span>DATE:</span>
                        <span>January 1, 2026</span>
                    </div>
                    <div>
                        <span>TO:</span>
                        <span>ALL RESIDENT MANAGER</span>
                    </div>
                    <div>
                        <span>RE:</span>
                        <span>PROPERTY OPERATION POLICY AND GUIDELINES</span>
                    </div>
                    <div>
                        <span>FROM:</span>
                        <span>4444 N. 7TH AVENUE LLC.</span>
                    </div>
                </div>

                <div className="ml-memo-rule" />

                <MemoItem num={1}>
                    All site staff{' '}
                    <strong>must check their emails and voicemails</strong> upon
                    arrival in Office, throughout the day, and prior to
                    departure. All telephone/emails messages must be addresses
                    within a 24-hour time period. If the site staff is expecting
                    a response/confirmation regarding any emails from the
                    Corporate/Back Office, site staff shall forward previous
                    email which they sent to the individual in the
                    corporate/back office and CC their immediate supervisor and
                    write <strong>“1<sup>st</sup> Request”</strong> in red and
                    bold font. After <strong>1<sup>st</sup> Request</strong>, if
                    the response is not received in 24-hours, forward previous
                    email to the individual and CC their immediate supervisor
                    and Asset Manager and write{' '}
                    <strong>“2<sup>nd</sup> Request”</strong> in red and bold
                    font. After <strong>2<sup>nd</sup> Request</strong>, if the
                    response is not received in 24-hours, forward previous email
                    to the individual and CC their immediate supervisor, Asset
                    Manager, and Mr. Jogani, and write{' '}
                    <strong>“3<sup>rd</sup> Request”</strong> in red and bold
                    font.
                </MemoItem>

                <MemoItem num={2}>
                    Timestamp machines have been provided to all sites. All
                    items received from applicants and or residents must be date
                    and time stamped on the date received. This includes housing
                    applications, correspondence received from residents, and{' '}
                    <strong>ALL</strong> forms of{' '}
                    <strong>Rent Payments</strong>. Money Orders &amp; Checks
                    need to be time stamp on the back.{' '}
                    <strong>NO EXCEPTIONS</strong>
                </MemoItem>

                <MemoItem num={3}>
                    Manager needs to take care of the company assets such as
                    Check Scanner, Printer, Computer, tablets, desk phones and
                    other company possession. Please make sure they are kept
                    clean and working properly. Due to personal negligence, you
                    may be hold responsible for damages.
                </MemoItem>

                <MemoItem num={4}>
                    Rent for each month is due on or before the{' '}
                    <strong>FIRST (1<sup>st</sup>) day of the month.</strong>
                </MemoItem>

                <MemoItem num={5}>
                    <strong>NO CASH ACCEPTED.</strong> Payment must be made in
                    the form of personal checks, cashier’s check, or money
                    order.
                </MemoItem>

                <MemoItem num={6}>
                    Tenants <strong><u>CANNOT</u></strong> drop any rent in the
                    drop-box. (If applicable) A sign should be placed near the
                    drop-box, stating,{' '}
                    <strong>
                        “PLEASE DO NOT DROP ANY RENT IN THE DROP-BOX.”
                    </strong>{' '}
                    If a sign is not present, the Property Manager shall print
                    and post a sign.{' '}
                    <em>
                        [<u>(9.25a NOTICE to Resident Rent Payment – Qsync)</u>{' '}
                        Qsync – Notices Folder]
                    </em>
                </MemoItem>

                <MemoFooter />
            </Paper>

            {/* PAGE 2 */}
            <Paper className="ml-memo" showCertificate={false}>
                <MemoItem num={7}>
                    <strong>
                        <em>
                            <u>IF AVAILABLE</u>
                        </em>
                    </strong>{' '}
                    Tenants can pay the rent online using below link. You will
                    need to provide the resident ID/t-code to residents to
                    register online.
                    <div className="ml-ym-sub">
                        a.{' '}
                        <u>
                            https://www.rentcafe.com/residentservices/apartmentsforrent/userlogin.aspx
                        </u>
                    </div>
                </MemoItem>

                <MemoItem num={8}>
                    Rent collection must be <strong>deposited daily</strong>.
                    Journals with bank receipts must be mailed to Excel office
                    on the same day of the deposit. You should not hold more
                    than $2,000 for next day deposit.{' '}
                    <strong>
                        All the deposit needs to be done before closing of
                        business day.
                    </strong>{' '}
                    For any reason holding more than $2,000.00, Managers to scan
                    all undeposited checks and email to{' '}
                    <strong>Supervisor</strong> and respective{' '}
                    <strong>Bookkeeper</strong>.
                </MemoItem>

                <MemoItem num={9}>
                    Monthly Rent Checks needs to be at Corporate Office end of
                    each month.
                </MemoItem>

                <MemoItem num={10}>
                    After the <strong>3<sup>rd</sup> day of the month</strong>,
                    no personal checks, <strong>only money orders</strong> or{' '}
                    <strong>Cashier’s check</strong> are accepted and a late fee
                    of $50 must be collected. (Rent + Late Fees).{' '}
                    <strong>
                        TIME STAMP ON THE BACK OF MONEY ORDER IS A MUST!
                    </strong>
                </MemoItem>

                <MemoItem num={11}>
                    <strong>Late fees for 2026</strong> starts on:
                    <div className="ml-ym-months">
                        {[
                            'January',
                            'February',
                            'March',
                            'April',
                            'May',
                            'June',
                            'July',
                            'August',
                            'September',
                            'October',
                            'November',
                            'December',
                        ].map((month) => (
                            <div key={month}>
                                4<sup>th</sup> {month}
                            </div>
                        ))}
                    </div>
                </MemoItem>

                <MemoItem num={12}>
                    Partial rents will not be collected <strong>EVER</strong>.
                </MemoItem>

                <MemoItem num={13}>
                    Managers are to serve the{' '}
                    <strong>3-Day Notice to Pay Rent or Quit</strong> for
                    non-payment of rent, Manager must check that the notices are
                    accurate before serving it to the tenant. The following
                    details are to be checked before serving any notice to the
                    tenant:
                    <ol className="ml-ym-alpha">
                        <li>
                            All tenant(s) in the lease agreement should be
                            mentioned.
                        </li>
                        <li>
                            The address should be complete and correct including
                            property name and unit number.
                        </li>
                        <li>
                            On the 3 day notice for non-payment of rent, the
                            delinquent rent amount should be accurate (not
                            overstated).
                        </li>
                        <li>
                            Mailing address for the property should be complete
                            (i.e., Leasing Office or Manager Unit#)
                        </li>
                        <li>
                            By delivering in person: should be the name of the
                            manager and see #4 complete property address.
                        </li>
                    </ol>
                </MemoItem>

                <MemoFooter />
            </Paper>

            {/* PAGE 3 */}
            <Paper className="ml-memo" showCertificate={false}>
                <p className="ml-ym-cont">
                    If there is any legal information or confirmation in the
                    TENANT MEMO in Yardi, that the tenant was on the eviction
                    process, Managers should first consult the Legal Department
                    or Supervisor before serving any Eviction related notices.
                    If Manager serves rent payment notice to the tenant who is
                    already on eviction, the eviction will be null and void,
                    Eviction Lawyer will end up dismissing the case.
                </p>

                <MemoItem num={14}>
                    <strong>3-Day Notice to Pay Rent or Quit</strong> should be
                    served to tenants who do not pay rent by{' '}
                    <strong>3<sup>rd</sup> Day of each month</strong>. Whenever
                    Manager receives any notice from their Bookkeeper or from
                    the Corporate office, the notice should be posted and mailed
                    on the same day.{' '}
                    <strong>3-Day Notice to Pay Rent or Quit</strong> you must
                    also serve following forms:
                    <div className="ml-ym-steps-head">
                        <strong>
                            <em>
                                <u>You will need to follow these Steps:</u>
                            </em>
                        </strong>
                    </div>
                    <ol className="ml-ym-roman">
                        <li>
                            One Copy will be <strong>Posted</strong> on the
                            Door.
                        </li>
                        <li>
                            Take Photo of the notice that is being posted along
                            with the unit #.
                        </li>
                        <li>
                            One Copy will be <strong>Mailed via USPS</strong> on
                            same day of serving the notice. You are required to
                            do <strong>Proof of Mailing</strong> when doing{' '}
                            <strong>USPS</strong>.
                        </li>
                        <li>
                            One Copy will be Added to Tenant File with{' '}
                            <strong>Proof of Service</strong>.{' '}
                            <u>
                                (DO NOT MAIL OR POST PROOF OF SERVICE)
                            </u>
                            <br />
                            <strong>
                                <u>
                                    *Notice should be folded before posting on
                                    the door so other residents cannot read.
                                </u>
                            </strong>
                        </li>
                    </ol>
                </MemoItem>

                <MemoItem num={15}>
                    If the tenant is a participant in the Section 8 Housing
                    Choice Voucher Program and is delinquent in the payment of
                    rent, a{' '}
                    <strong>Thirty (30) Day Notice to Pay Rent or Quit</strong>,
                    as required under applicable law, must be properly served.
                </MemoItem>

                <MemoItem num={16}>
                    For properties located in the City of Los Angeles, a{' '}
                    <strong>Right to Counsel Notice</strong> must be served with
                    the applicable legal notice, in accordance with governing
                    laws and regulations.
                </MemoItem>

                <MemoItem num={17}>
                    Any kind of notice that is posted on the tenant’s door needs
                    to be timestamped, folded in half and taped to the door.
                    Make sure it’s not readable or showing any tenant
                    information. Notice also needs to be scanned and uploaded in
                    Yardi.{' '}
                    <strong>
                        NO EXCEPTIONS (Resident Screen – Data – Attachments –
                        Upload – Choose File - Upload)
                    </strong>
                </MemoItem>

                <MemoItem num={18}>
                    Tenant, who are delinquent after serving 3 day to pay or
                    quit notice, must be sent to eviction once the notice
                    expires, unless approved by the Supervisor.
                </MemoItem>

                <MemoItem num={19}>
                    Managers and Supervisors <strong><u>CANNOT</u></strong>{' '}
                    cancel the Eviction. Eviction will only be canceled by
                    Corporate Office. <strong><u>DO NOT</u></strong> email
                    Eviction Lawyer directly.
                    <div className="ml-ym-sub">
                        a. If tenant pays-make sure <strong>first</strong> to
                        get an approval from the Supervisor, then fax/email
                        copies of money order and bank receipts to Corporate
                        Office.
                    </div>
                </MemoItem>

                <MemoFooter />
            </Paper>

            {/* PAGE 4 */}
            <Paper className="ml-memo" showCertificate={false}>
                <MemoItem num={20}>
                    Managers cannot make Payment Plan with tenant without
                    supervisor’s written authorization.
                </MemoItem>

                <MemoItem num={21}>
                    Before giving keys to a New Tenant, make sure the complete
                    Move-in package (including photos of unit condition) is
                    signed by Manager and Tenant(s) and Move-in package must be
                    in Corporate Office within 7 business days. Vehicle
                    Registration and Proof of Insurance should be obtained at
                    the time of Move-in.
                </MemoItem>

                <MemoItem num={22}>
                    <strong>
                        <u>
                            No keys will be given to tenant unless the unit is
                            100 % ready to Move-in
                        </u>
                    </strong>
                </MemoItem>

                <MemoItem num={23}>
                    Managers must keep their own copies of property keys and
                    have access to all rooms and units.
                    <div className="ml-ym-sub">
                        a. If any keys are changed (excluding those for units),
                        they must provide a copy to corporate.
                    </div>
                </MemoItem>

                <MemoItem num={24}>
                    Move-out reports must be emailed with pictures to your
                    Supervisor &amp; Tirsa at Corporate Office for review as
                    soon as possible (no more than <strong>5 days</strong>),
                    it’s a{' '}
                    <strong>
                        MUST. This will help Corporate Office
                    </strong>{' '}
                    to process any refund or send to collection within 7 days
                    from the move-out date.
                </MemoItem>

                <MemoItem num={25}>
                    No Manager can <strong>REVISE</strong> the Rental Documents
                    once both the parties have signed and executed.{' '}
                    <strong>NO NOTES / NO CORRECTIONS</strong> of any kind{' '}
                    <strong>ALLOWED</strong> on Rental documents.
                </MemoItem>

                <MemoItem num={26}>
                    Manager should inform Accounts Payable in-charge when to{' '}
                    <strong>TURN OFF/ON</strong> the Utilities (Gas &amp; Power)
                    when there is a New Move-In. Utilities should be transferred
                    within 5-Days of New Move-In.
                </MemoItem>

                <MemoItem num={27}>
                    Managers’ must have at least 3 files per vacant unit in
                    processing at all times. Need to inform the prospect that we
                    have <strong>First Come First Serve</strong> approach if
                    there is no waitlist, All the documents need to be Time
                    Stamped to confirm the validity of First Come First Serve.
                    All the documents need to be brought ASAP to process the
                    application faster.
                </MemoItem>

                <MemoItem num={28}>
                    <strong>
                        Work orders must be completed within Five (5) business
                        days.
                    </strong>{' '}
                    If for any reason work order is going to take longer than{' '}
                    <strong>(5) days</strong> then you are required to get
                    approval from your supervisors and stating why it will not
                    be complete within <strong>(5) days</strong> with backup and
                    email to respective team members including Your Supervisors.
                </MemoItem>

                <MemoItem num={29}>
                    ALL completed Work Orders need to be Filed in GREEN WORK
                    ORDER Folders that have been provided on site.
                </MemoItem>

                <MemoItem num={30}>
                    Managers should inspect their properties daily and oversee
                    the maintenance and cleaning staff.
                </MemoItem>

                <MemoFooter />
            </Paper>

            {/* PAGE 5 */}
            <Paper className="ml-memo" showCertificate={false}>
                <MemoItem num={31}>
                    Vacant units must be turned (Rent Ready) within{' '}
                    <strong>
                        <u>Seven (7) days</u>
                    </strong>
                    . Managers must walk and check Vacant Unit on daily basis,
                    to ensure no sign of damages or intrusion. If managers find
                    any damage or intrusion, they shall report to supervisors
                    immediately. For the units that need a longer period to get
                    rent ready, you must request via email for extension to your{' '}
                    <strong>Supervisor</strong> and <strong>Management</strong>{' '}
                    with a reason.
                </MemoItem>

                <MemoItem num={32}>
                    Vacant Unit Must be Rented within 15 Days from Moveout date.
                </MemoItem>

                <MemoItem num={33}>
                    Managers are <strong>NOT ALLOWED</strong> to give Office
                    Keys to <strong>ANYONE</strong> Without prior approval from
                    your supervisor.
                </MemoItem>

                <MemoItem num={34}>
                    Incident Reports must be emailed right away after the
                    incident has happened. If it’s after hours, then please do
                    it on the following business day. Once the report is
                    completed, please ensure it is sent to the supervisor and
                    also forwarded to{' '}
                    <strong>
                        <u>Incidentreportteam@navkarservices.com</u>
                    </strong>
                    . Kindly note that this email address is monitored by
                    Maggie, Martha, Inspection team, and the Surveillance team.
                    Please refrain from sending the report to them individually.
                    <div style={{ marginTop: 8 }}>
                        - <u>Please include the following items when sending the report:</u>
                    </div>
                    <ol className="ml-ym-alpha">
                        <li>Incident Report (print and timestamp)</li>
                        <li>Police Report (if available)</li>
                        <li>Photos (if available)</li>
                        <li>
                            Videos (if available – request to Surveillance Team)
                        </li>
                        <li>Tenant’s or Witness’s written statement.</li>
                    </ol>
                </MemoItem>

                <MemoItem num={35}>
                    IF you are told by anyone on Excel Residential Team that we
                    do not order parts or we do not buy parts to complete work
                    order or having issues with maintenance staff; Managers must
                    report the issues immediately to their supervisor. If no
                    progress or resolution has been made within 48 hours of
                    speaking to the Supervisor; Managers are to contact
                    Corporate immediately.{' '}
                    <strong>
                        <u>
                            Tirsa Esquivel &amp; Erika Arias can be reached at
                            (213) 531 – 9789
                        </u>
                    </strong>
                </MemoItem>

                <MemoItem num={36}>
                    You are only supposed to provide Corporate Office Email
                    Address if Any Inspector from City, Housing or Code
                    Endorsement is requesting to send any type of Notices/
                    Reports/ Documents. <strong><u>DO NOT</u></strong> give your
                    Property Email Address or Supervisor’s Email Address.
                    <div className="ml-ym-sub">
                        a. <u>Info@excelresidential.com</u>
                    </div>
                </MemoItem>

                <MemoItem num={37}>
                    You are only suppose to provide Following Mailing Address if
                    any Inspector from City, Housing or Code Endorsement is
                    requesting to send any type of Notices/Reports/Documents.{' '}
                    <strong><u>DO NOT</u></strong> give your Property address.
                    <div className="ml-ym-sub">
                        <strong>a. P.O. Box 57039, Los Angeles, CA 90057</strong>
                    </div>
                </MemoItem>

                <MemoFooter />
            </Paper>

            {/* PAGE 6 */}
            <Paper className="ml-memo" showCertificate={false}>
                <MemoItem num={38}>
                    Do not give out your personal or maintenance company cell
                    phone numbers to tenants. Personal cell phones may not be
                    used for Business Purposes unless it’s an emergency.
                </MemoItem>

                <MemoItem num={39}>
                    Any Afterhours Emergency Tenants should always call{' '}
                    <strong>
                        <u>(213) 531 – 9789.</u>
                    </strong>
                </MemoItem>

                <MemoItem num={40}>
                    Petty cash should be used for emergency purposes only. DO
                    NOT wait until you run out of Petty cash to get reimbursed.
                    <div className="ml-ym-sub">
                        a. Original receipt is required for Petty cash
                        Reimbursement.
                    </div>
                </MemoItem>

                <MemoItem num={41}>
                    Every Personnel has to clock in and clock out using{' '}
                    <strong>TSHEETS</strong> Application. Before clocking in you
                    have to select the property, you are working at and then
                    clock in. If moving from one property to another you are
                    suppose to SWITCH the property you are going to work at.
                    Every Personnel has to{' '}
                    <strong>
                        MANDATORILY TAKE A LUNCH, YOU HAVE TO CLOCK IN AND CLOCK
                        OUT DURING LUNCH BREAKS.
                    </strong>{' '}
                    Also, DO NOT forget to take your 10 MINUTES PAID REST
                    BREAKS. Personnel that are scheduled to work more than five
                    (5) hours must take a thirty (30) minute uninterrupted meal
                    period, off the clock, that must begin before the end of the
                    fifth hour of work. Kindly refer to handbook/ Supervisor/
                    Corporate office for any late reporting/Absences. If you
                    have any further questions, please contact following:
                    <div className="ml-ym-sub">
                        a. Ext 223 or/and 105
                        <br />
                        b. <strong>Email:</strong> Vijay Daffu -{' '}
                        <u>hr1@navkarservices.com</u>
                        <br />
                        &nbsp;&nbsp;&nbsp;&nbsp;- <strong>CC Email</strong>{' '}
                        Maggie Satish: <u>msatish@excelresidential.com</u>
                    </div>
                </MemoItem>

                <MemoItem num={42}>
                    Obtain Supervisors written approval for all before and/or
                    after hours Clock Ins/Clock Outs. Anytime corporate or back
                    office contact you for work related matter during your
                    non-working hours, it is your responsibility to report your
                    worked hours via <strong>EMAIL ONLY</strong> by next working
                    day to HR, and your immediate supervisor with details of the
                    calls, along with time in and time out{' '}
                    <strong>to following Extension and Email:</strong>
                    <div className="ml-ym-sub">
                        a. Ext 223 or/and 105
                        <br />
                        b. <strong>Email:</strong> Vijay Daffu -{' '}
                        <u>hr1@navkarservices.com</u>
                        <br />
                        &nbsp;&nbsp;&nbsp;&nbsp;- <strong>CC Email</strong>{' '}
                        Maggie Satish: <u>msatish@excelresidential.com</u>
                    </div>
                </MemoItem>

                <MemoItem num={43}>
                    Any IT related matters such as Computers, Printers, Knox,
                    T-sheets, Yardi, Phone/Tablet and related matters contact IT
                    support at following Extension and Email:
                    <div className="ml-ym-sub">
                        a. Ext: 127 or/and 336
                        <br />
                        b. <strong>Email:</strong>{' '}
                        <strong>
                            <u>ithelpdesk@navkarservices.com</u>
                        </strong>
                        <br />
                        &nbsp;&nbsp;&nbsp;&nbsp;- <strong>CC Email:</strong>{' '}
                        <u>itmgr@navkarservices.com</u>
                    </div>
                </MemoItem>

                <MemoItem num={44}>
                    Leave requests/time off requests are used to assist with
                    personnel scheduling and operational planning. As a result,
                    all foreseeable requests must be submitted well
                </MemoItem>

                <MemoFooter />
            </Paper>

            {/* PAGE 7 — SIGNATURE + COMMENTS + AUDIT CERTIFICATE */}
            <Paper className="ml-memo">
                <p className="ml-ym-cont">
                    in advance. Emergency requests may require additional
                    documentation. All approval must be provided in writing. In
                    the event a leave is NOT approved but the personnel takes
                    the time off, disciplinary action could result.
                </p>

                <MemoItem num={45}>
                    Vacation Request must be submitted 4 weeks in advance to HR
                    Dept.
                </MemoItem>

                <MemoItem num={46}>
                    <strong>
                        All personnel must present a professional image and
                        dress in a manner befitting the job.
                    </strong>{' '}
                    You will be expected to use good judgement in regards to
                    business casual dress code standards as we need our
                    personnel to project a professional image for our tenants,
                    potential tenants and community visitors.
                </MemoItem>

                <MemoItem num={47}>
                    <strong>
                        <u>
                            IF Supervisor or Corporate Office states anything
                            CONTRARY to what’s listed in this Memo, please
                            contact Human Resources for Clarifications/Update
                            Immediately.
                        </u>
                    </strong>
                </MemoItem>

                <MemoItem num={48}>
                    Each property must maintain a manager’s property binder and
                    refer to it before contacting their supervisor for any
                    questions.
                </MemoItem>

                <div className="ml-memo-closing">
                    <p>Your cooperation is highly appreciated!</p>
                    <p>Please acknowledge receipt by signing below.</p>
                    <p>
                        All site staff must comply with the policies and
                        procedures as outlined above. Please sign and date
                        below.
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
                            Manager:
                            <Req name="print_name" />
                        </span>
                        <Field name="print_name" style={{ width: 195 }} />
                        <span
                            className="ml-memo-sig-lbl"
                            style={{ marginLeft: 90 }}
                        >
                            Date:
                        </span>
                        <SignedDateField style={{ width: 155 }} />
                    </div>
                </div>

                <div className="ml-ym-comments">
                    <div className="ml-memo-sig-lbl">Comments:</div>
                    <Field
                        name="comments"
                        maxLength={1000}
                        style={{ width: '100%', marginTop: 6 }}
                    />
                    <div className="ml-ym-rule" />
                    <div className="ml-ym-rule" />
                    <div className="ml-ym-rule" />
                </div>

                <MemoFooter />
            </Paper>
        </>
    );
}

