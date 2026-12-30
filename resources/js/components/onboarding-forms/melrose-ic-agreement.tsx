import {
    Field,
    Paper,
    Req,
    SignatureField,
    SignedDateField,
} from '@/components/onboarding-forms/paper';

function AgreementFooter({ page }: { page: number }) {
    return (
        <div className="ml-ic-footer">
            <span>{page}</span>
            <span>Independent Contractor Agreement</span>
        </div>
    );
}

/**
 * 4444 N. 7TH AVENUE LLC — Independent Contractor – Service Agreement (10 pages).
 * Exact replica of Melrose PDF #1 (shared by Manager & Maintenance off-site IC packets).
 * Employer (HR) fills Contractor Name, Hourly Rate, Notice Name/Address, and Company signature.
 * Contractor (Candidate) signs and prints their name on Page 10.
 */
export function MelroseIcAgreement() {
    return (
        <>
            {/* PAGE 1 */}
            <Paper className="ml-ic" showCertificate={false}>
                <h1 className="ml-ic-title">
                    INDEPENDENT CONTRACTOR – SERVICE AGREEMENT
                </h1>

                <p className="ml-ic-p">
                    THIS{' '}
                    <strong>INDEPENDENT CONTRACTOR AGREEMENT</strong> is made
                    and entered into between{' '}
                    <strong>4444 N. 7TH AVENUE LLC</strong> (hereinafter{' '}
                    <strong>“Company”</strong>){' '}
                    <Field
                        name="contractor_name"
                        party="employer"
                        style={{ width: 170 }}
                        placeholder="Contractor Name"
                    />
                    <Req name="contractor_name" party="employer" /> (hereinafter{' '}
                    <strong>“Contractor”</strong>) (hereinafter alternatively
                    referred to as <strong>“Operational Contractor”</strong> or{' '}
                    <strong>“Independent Contractor”</strong>).
                </p>

                <p className="ml-ic-p">
                    WHEREAS, Company is in the business of building
                    administration;
                </p>

                <p className="ml-ic-p">
                    WHEREAS, Independent Contractor is in the capacity as an
                    operational contractor who has skill and expertise in the
                    area of services which are required by Company. Operational
                    Contractor represents that Contractor possesses the
                    technical abilities and skills to provide operational
                    services to the Company;
                </p>

                <p className="ml-ic-p">
                    WHEREAS, it is specifically intended by the parties, and
                    each of them, that Contractor shall perform the requested
                    services as an independent contractor and not as an employee
                    of the Company; and
                </p>

                <p className="ml-ic-p">
                    WHEREAS, the relationship created by this Agreement is one
                    of Independent Contractor whereby Operational Contractor is
                    not an agent or employee of Company and is not entitled to
                    the benefits provided by Company to its employees, including
                    but not limited to Workers’ Compensation Insurance and/or
                    unemployment insurance benefits.
                </p>

                <p className="ml-ic-p">
                    NOW, THEREFORE, in consideration of the mutual promises,
                    covenants and agreements as hereinafter set forth, the
                    parties hereto do hereby agree as follows and enter into the
                    following Agreement:
                </p>

                <h2 className="ml-ic-sec">
                    <span>1.</span>
                    <u>Statement of Relationship.</u>
                </h2>

                <p className="ml-ic-p">
                    Operational Contractor meets all the requirements to provide
                    professional operational services where they shall be
                    required to perform their duties pursuant to this Agreement
                    in the State of Arizona. Contractor also represents that
                    Contractor is not currently subject to any professional
                    disciplinary proceeding of any state or federal authorities
                    or to any disciplinary action in any facility in any
                    jurisdiction.
                </p>

                <p className="ml-ic-p">
                    It is understood and agreed that the parties hereto are
                    entering into an independent contractor relationship. This
                    Agreement is not intended to create a relationship of
                    agency, partnership, joint venture, employment or otherwise
                    except as set forth in this Agreement. Except as Company may
                    specify in writing, Contractor shall have no authority,
                    express or implied, to act on behalf of Company in any
                    capacity whatsoever as an agent. Contractor shall have no
                    authority, express or implied, pursuant to this Agreement to
                    bind Company to any obligation whatsoever.
                </p>

                <p className="ml-ic-p">
                    Contractor’s services shall be contingent upon completion of
                    Company’s defined credentialing and privileging process to
                    ensure Contractor is: (i) qualified to provide the requisite
                    services in the State of Arizona; (ii) will deliver services
                    in accordance with all relevant federal, state, and local
                    laws and regulations, including, but not limited to,
                    non-discrimination laws, and (iii) competent and fit to
                    perform assigned duties.
                </p>

                <p className="ml-ic-p">
                    Contractor represents that Contractor has the qualifications
                    and abilities to perform the services under this Agreement
                    in a professional manner, without the advice, control, or
                    supervision of Company.
                </p>

                <AgreementFooter page={1} />
            </Paper>

            {/* PAGE 2 */}
            <Paper className="ml-ic" showCertificate={false}>
                <p className="ml-ic-p">
                    Contractor shall comply with all laws, ordinances, statutes
                    and regulations relating to Contractor’s business conduct
                    and Contractor shall be solely responsible for such
                    instrumentalities, business organization, permits, licenses
                    and other forms of clearance from governmental or regulatory
                    agencies, if any, as Contractor deems necessary for the
                    conduct of Contractor’s business, all at Contractor’s own
                    cost and expense.
                </p>

                <h2 className="ml-ic-sec">
                    <span>2.</span>
                    <u>Operational Services.</u>
                </h2>

                <p className="ml-ic-p">
                    Company hereby agrees to accept the services of Contractor,
                    and Contractor hereby agrees to provide and perform the
                    services which are specified herein upon the terms and
                    conditions hereinafter set forth.
                </p>

                <h2 className="ml-ic-sec">
                    <span>3.</span>
                    <u>Duties and Responsibilities.</u>
                </h2>

                <p className="ml-ic-p">
                    <span className="ml-ic-sub">A.</span> Operational Contractor
                    will provide expertise, skills, and services to Company by
                    providing services and performing assignments within the
                    expertise of Operational Contractor as may be designated by
                    Company and accepted by Contractor. Such expertise, skills,
                    and services include, but are not limited to the following:
                </p>

                <ul className="ml-ic-bullets">
                    <li>Good organizational skills and attention to detail.</li>
                    <li>
                        Available to work flexible schedule for special
                        projects.
                    </li>
                    <li>
                        Must have initiative in identifying and handling tasks
                        on a daily basis.
                    </li>
                    <li>
                        Rental Activities:
                        <ul className="ml-ic-subbullets">
                            <li>Advertising preparation</li>
                            <li>Inserting ads in newspapers</li>
                            <li>Sign ordering and placement</li>
                            <li>Showing vacancies</li>
                            <li>
                                Completing Resident applications, rental
                                agreement &amp; accepting deposits
                            </li>
                            <li>Keeping vacant units cleaned</li>
                            <li>Answering phones</li>
                        </ul>
                    </li>
                    <li>
                        Rent Collection:
                        <ul className="ml-ic-subbullets">
                            <li>Collecting rents when due</li>
                            <li>Executing receipts for money collected</li>
                            <li>Collecting late rents and late charges</li>
                            <li>
                                Preparing and serving 3-day Notices to Pay Rent
                                or Quit
                            </li>
                        </ul>
                    </li>
                    <li>
                        Administration:
                        <ul className="ml-ic-subbullets">
                            <li>Depositing collections in bank</li>
                            <li>Reconciling bank accounts</li>
                            <li>Keeping reports on rent – Competitive units</li>
                            <li>Compiling rent change notices</li>
                            <li>Maintaining rent collection records</li>
                            <li>
                                Preparing late charge or delinquent notices
                            </li>
                            <li>Preparing and filing unlawful detainers</li>
                            <li>Enforcement of apartment rules</li>
                        </ul>
                    </li>
                    <li>
                        Record Keeping:
                        <ul className="ml-ic-subbullets">
                            <li>Income receipts</li>
                            <li>Expenses</li>
                        </ul>
                    </li>
                </ul>

                <AgreementFooter page={2} />
            </Paper>

            {/* PAGE 3 */}
            <Paper className="ml-ic" showCertificate={false}>
                <ul className="ml-ic-bullets" style={{ marginTop: 0 }}>
                    <li style={{ listStyle: 'none' }}>
                        <ul className="ml-ic-subbullets">
                            <li>Resident name register</li>
                            <li>Employee’s weekly time report</li>
                            <li>Unit maintenance report</li>
                        </ul>
                    </li>
                    <li>
                        Including, but not limited to the work assigned by the
                        Company.
                    </li>
                </ul>

                <p className="ml-ic-p">
                    <span className="ml-ic-sub">B.</span> Contractor may be
                    permitted to use the Company’s premises, facilities, and any
                    equipment, if necessary, to complete the assigned projects.
                </p>

                <p className="ml-ic-p">
                    <span className="ml-ic-sub">C.</span> The parties, and each
                    of them, further understand that Operational Contractor is
                    not an agent of the Company and thus has no power, right or
                    authority, express or implied, to bind, commit or obligate
                    Company to act in any manner unless specifically authorized
                    by an officer of the Company.
                </p>

                <p className="ml-ic-p">
                    <span className="ml-ic-sub">D.</span> Operational Contractor
                    is a Contractor acting as an Independent Contractor of the
                    Company.
                </p>

                <p className="ml-ic-p">
                    <span className="ml-ic-sub">E.</span> Operational Contractor
                    expressly acknowledges that Contractor may apply time
                    according to Contractor’s own judgment and discretion to
                    assist Contractor in developing plan(s) to deliver the
                    agreed upon services to the Company.
                </p>

                <h2 className="ml-ic-sec">
                    <span>4.</span>
                    <u>Compensation.</u>
                </h2>

                <p className="ml-ic-p">
                    <span className="ml-ic-sub">A.</span> The Company shall
                    compensate Operational Contractor{' '}
                    <Field
                        name="hourly_rate"
                        party="employer"
                        style={{ width: 82 }}
                        placeholder="$0.00"
                    />
                    <Req name="hourly_rate" party="employer" />{' '}
                    <strong>per hour</strong> for Contractor services. Payments
                    shall be made to Contractor on a semi-monthly basis on the
                    10<sup>th</sup> and 25<sup>th</sup> of the month. All
                    Contractors are paid by check on the above-mentioned payday.
                    If the regular payday falls on a Company-recognized holiday
                    or Saturday, Contractor will be paid on the last business
                    day before the above-described schedule. If the regular
                    payday falls on a Sunday, Contractor will be paid on the
                    next business day.
                </p>

                <p className="ml-ic-p">
                    <span className="ml-ic-sub">B.</span> No deductions or
                    withholdings for taxes, disability, insurance, license or
                    other business-related expense shall be made from payment to
                    Operational Contractor.
                </p>

                <p className="ml-ic-p">
                    <span className="ml-ic-sub">C.</span> Operational Contractor
                    shall not charge Company for meals, cellphone, internet,
                    automobile, travel time or other expenses incurred.
                </p>

                <p className="ml-ic-p">
                    <span className="ml-ic-sub">D.</span> Independent Contractor
                    will not be eligible for any Company benefits.
                </p>

                <h2 className="ml-ic-sec">
                    <span>5.</span>
                    <u>Taxes, Licenses and Insurance.</u>
                </h2>

                <p className="ml-ic-p">
                    Operational Contractor agrees to comply with all laws,
                    ordinances, statutes and regulations relating to the conduct
                    of Contractor’s business including, but not limited to,
                    obtaining any business licenses and/or insurance required.
                    The appropriate state or city business license shall be in
                    the name of Operational Contractor. Contractor agrees that
                    any taxes, insurance premiums, licenses or fees incurred by
                    Contractor are Contractor’s sole and exclusive
                    responsibility and that no deductions or reimbursement by
                    Company for any of the above will be made by the Company.
                </p>

                <p className="ml-ic-p">
                    If the laws require Contractor to have an active license,
                    Contractor represents that Contractor maintains a valid
                    license that allows Contractor to operate in the relevant
                    jurisdiction to render the requisite services.
                </p>

                <AgreementFooter page={3} />
            </Paper>

            {/* PAGE 4 */}
            <Paper className="ml-ic" showCertificate={false}>
                <h2 className="ml-ic-sec" style={{ marginTop: 0 }}>
                    <span>6.</span>
                    <u>
                        Intellectual Property Rights; Trade Secrets and
                        Confidential Information.
                    </u>
                </h2>

                <p className="ml-ic-p">
                    <span className="ml-ic-sub">A.</span> All property or other
                    information or any other materials of any kind relating in
                    any manner whatsoever to the Company or to the clients,
                    products, or services of the Company, whether prepared by
                    Company or Contractor, shall be the exclusive property of
                    Company. All such items shall be promptly returned to
                    Company upon termination of this Agreement. Further, all
                    files, documents, memoranda, drafts, notes and other
                    writings of Contractor used by Maintenance for providing
                    maintenance services to the Company shall be the exclusive
                    property of Contractor.
                </p>

                <p className="ml-ic-p">
                    <span className="ml-ic-sub">B.</span>{' '}
                    <strong>
                        <u>Confidential Information</u>:
                    </strong>{' '}
                    During the performance of Contractor’s obligations
                    hereunder, Contractor (including its workers, if any) may
                    obtain, receive or have access to certain valuable
                    materials, information, and/or data relating to intellectual
                    property, know-how, businesses, operations, finances and/or
                    commercial, marketing, research and development and/or other
                    plans and strategies of Company or its Affiliates (the{' '}
                    <strong>“Disclosing Party”</strong>), which Company or its
                    Affiliates considers to be confidential and proprietary. All
                    such materials, information and/or data, together with all
                    copies, summaries, notes, analyses and/or studies thereof or
                    pertaining thereto, whether written or recorded in
                    electronic or other format and on whatever media, are herein
                    collectively referred to as{' '}
                    <strong>“Confidential Information.”</strong> Confidential
                    Information includes, without limitation, (i) Work Product,
                    (ii) source code, prices, trade secrets, mask works,
                    databases, designs and techniques, engine protocols, models,
                    displays and manuals, and the selection, coordination, and
                    arrangement of the contents of such materials and (iii) any
                    information concerning research activities and plans,
                    customers, marketing or sales plans, sales forecasts or
                    results of marketing efforts, pricing or pricing strategies,
                    costs, operational techniques, strategic plans, information
                    relating to the Disclosing Party’s customers, business
                    partners, and personnel, and unpublished financial
                    information, including information concerning revenues,
                    profits and profit margins, will be deemed confidential and
                    proprietary to the Disclosing Party, regardless of whether
                    such information was disclosed intentionally or
                    unintentionally or marked as “confidential” or
                    “proprietary”.
                </p>

                <p className="ml-ic-p">
                    <strong>
                        <u>Exclusions.</u>
                    </strong>{' '}
                    Confidential Information will not include any information or
                    material, or any element thereof, to the extent any such
                    information or material, or any element thereof: (a) has
                    previously become or is generally known by the public,
                    unless it has become generally known through a breach of
                    this Agreement or a similar confidentiality or non-disclosure
                    agreement, obligation or duty; (b) was already rightfully
                    known to Contractor prior to being disclosed by or obtained
                    from the Disclosing Party; (c) has been or is hereafter
                    rightfully received by Contractor from a third person (other
                    than the Disclosing Party) without restriction on disclosure
                    and without breach of a duty of confidentiality to the
                    Disclosing Party; or (d) has been independently developed by
                    Contractor without access to Confidential Information of the
                    Disclosing Party. It will be presumed that any Confidential
                    Information in Contractor’s or any of its worker’s
                    possession is not within exceptions (b), (c) or (d) above,
                    and the burden will be upon Contractor to prove otherwise by
                    records and documentation.
                </p>

                <p className="ml-ic-p">
                    <strong>
                        <u>Treatment of Confidential Information.</u>
                    </strong>{' '}
                    Contractor recognizes the importance of Company’s
                    Confidential Information. In particular, Contractor
                    recognizes and agrees that the Confidential Information is
                    critical to Company’s businesses and that Company would not
                    enter into this Agreement without assurance that such
                    information and the value thereof will be protected.
                    Accordingly, Contractor agrees as follows: (a) Contractor
                    will hold any and all
                </p>

                <AgreementFooter page={4} />
            </Paper>

            {/* PAGE 5 */}
            <Paper className="ml-ic" showCertificate={false}>
                <p className="ml-ic-p ml-ic-noindent">
                    Confidential Information it obtains in strictest confidence
                    and will use and permit use of Confidential Information
                    solely for the purposes of this Agreement. Without limiting
                    the foregoing, Contractor shall use at least the same degree
                    of care (and shall cause any of its worker to use at least
                    the same degree of care), but no less than reasonable care,
                    to avoid disclosure or use of this Confidential Information
                    as Contractor employs with respect to its own Confidential
                    Information of a like importance; (b) Contractor may
                    disclose or provide access to its responsible employees who
                    have a need to know and may make copies of Confidential
                    Information only to the extent reasonably necessary to carry
                    out its obligations hereunder; and (c) Contractor currently
                    has, and in the future will maintain in effect and enforce,
                    rules and policies to protect against access to or use or
                    disclosure of Confidential Information other than in
                    accordance with this Agreement, including without limitation
                    written instructions to and agreements with employees and
                    agents (including, without limitation, all of its workers)
                    who are bound by an obligation of confidentiality no less
                    restrictive than set forth in this Agreement to ensure that
                    such employees and agents protect the confidentiality of
                    Confidential Information. Contractor will instruct its
                    employees and agents not to disclose Confidential
                    Information to third parties, including without limitation
                    customers, subcontractors or consultants, without the
                    Disclosing Party’s prior written consent; and will notify
                    the Disclosing Party immediately of any unauthorized
                    disclosure or use, and will cooperate with the Disclosing
                    Party to protect all proprietary rights in and ownership of
                    its Confidential Information.
                </p>

                <p className="ml-ic-p">
                    <strong>
                        <u>Compelled Disclosures.</u>
                    </strong>{' '}
                    To the extent required by applicable law or by lawful order
                    or requirement of a court or governmental authority having
                    competent jurisdiction over Contractor, Contractor may
                    disclose Confidential Information in accordance with such
                    law or order or requirement, provided that as soon as
                    possible after becoming aware of such law, order or
                    requirement and prior to disclosing Confidential Information
                    pursuant thereto, Contractor will so notify the Disclosing
                    Party in writing and, if possible, Contractor will provide
                    the Disclosing Party notice not less than five (5) business
                    days prior to the required disclosure. Contractor will use
                    reasonable efforts not to release Confidential Information
                    pending the outcome of any measures taken by the Disclosing
                    Party to contest, otherwise oppose or seek to limit such
                    disclosure by Contractor and any subsequent disclosure or
                    use of Confidential Information that may result from such
                    disclosure. Contractor will cooperate with and provide
                    assistance to the Disclosing Party regarding such measures.
                    Notwithstanding any such compelled disclosure by Contractor,
                    such compelled disclosure will not otherwise affect
                    Contractor’s obligations hereunder with respect to
                    Confidential Information so disclosed.
                </p>

                <p className="ml-ic-p">
                    <strong>
                        <u>Return of Confidential Information.</u>
                    </strong>{' '}
                    On Company’s written request or upon expiration or
                    termination of this Agreement for any reason, Operational
                    Contractor will promptly: (a) return or destroy, at
                    Company’s option, all originals and copies of all documents
                    and materials it or any Temporary Worker has received
                    containing Company’s Confidential Information; and (b)
                    deliver or destroy, at Company’s option, all originals and
                    copies of all summaries, records, descriptions,
                    modifications, negatives, drawings, adoptions and other
                    documents or materials, whether in writing or in
                    machine-readable form, prepared by Contractor or any worker,
                    prepared under Contractor’s direction, or at its request
                    from the documents and materials referred to in
                    subparagraph (a), and provide a notarized written statement
                    to Company’s certifying that all documents and materials
                    referred to in subparagraphs (a) and (b) have been delivered
                    to Company or destroyed, as requested by Company.
                </p>

                <AgreementFooter page={5} />
            </Paper>

            {/* PAGE 6 */}
            <Paper className="ml-ic" showCertificate={false}>
                <p className="ml-ic-p">
                    <strong>
                        <u>Non-Exclusive Equitable Remedy.</u>
                    </strong>{' '}
                    Contractor acknowledges and agrees that due to the unique
                    nature of Confidential Information there can be no adequate
                    remedy at law for any breach of its obligations hereunder,
                    that any such breach or threatened breach may allow
                    Contractor or third parties to unfairly compete with Company
                    resulting in irreparable harm to Company, and therefore,
                    that upon any such breach or any threat thereof, Company
                    will be entitled to appropriate equitable and injunctive
                    relief from a court of competent jurisdiction without the
                    necessity of proving actual loss, in addition to whatever
                    remedies Company might have at law or equity. In the event
                    that Confidential Information obtained in connection with
                    this Agreement is suspected to have been compromised,
                    Contractor shall provide immediate written notification to
                    Company. Contractor agrees to reimburse Company for any
                    costs incurred by Company to investigate and respond to
                    potential breaches of this Confidential Information,
                    including, where applicable, the cost of notifying
                    individuals who may be impacted by the breach, attorneys’
                    fees, court costs and expenses, and for any monetary damages
                    or penalties Company incurs or is assessed.
                </p>

                <p className="ml-ic-p">
                    Contractor understands and agrees that any unauthorized
                    disclosure of confidential information or trade secrets will
                    be cause for termination of this Agreement and legal action,
                    even if Contractor does not actually benefit from the
                    disclosed information.
                </p>

                <p className="ml-ic-p">
                    Contractor promises and agrees not to engage in competition
                    with Company at any time after the termination of this
                    Agreement, while making use of Company’s trade secrets,
                    including but not limited to, customer lists, supplier
                    lists, price lists and pricing information, and methods or
                    processes used in the operation of Company’s business.
                </p>

                <h2 className="ml-ic-sec">
                    <span>7.</span>
                    <u>Status of Operational Contractor and Contractor’s Workers/Employees.</u>
                </h2>

                <p className="ml-ic-p">
                    If Operational Contractor brings in its own workers to
                    perform the services under this Agreement, Operational
                    Contractor workers are not Company’s employees. Nothing in
                    this Agreement shall create an employment, agency, joint
                    venture or partnership relationship between the parties.
                    Operational Contractor has no right to bind Company in any
                    manner except to the extent that Company specifically
                    authorizes Contractor to do so in regard to any application
                    or other matter required as a part of the services.
                    Contractor acknowledges and agrees that any Contractor’s
                    workers it furnishes to perform services for Company under
                    this Agreement is an employee of Contractor and is not an
                    employee of Company. Absent approval in writing, every
                    worker Contractor provides for each Work Assignment must be
                    a W-2 employee of Operational Contractor. Contractor
                    acknowledges and agrees that all matters of compensation and
                    benefits (including pension plans, profit sharing plans,
                    life insurance plans, medical plans, cafeteria plans,
                    disability plans, severance plans, vacation or sickness
                    arrangements, bonus or stock option arrangements, or any
                    other compensation or incentive compensation arrangements)
                    of any nature whatsoever for its workers are solely matters
                    between Contractor and its workers. Contractor agrees that
                    it shall be solely responsible for the withholding and
                    payment of any payroll deductions and taxes, and the
                    provision of workers’ compensation and unemployment
                    insurance coverage, for or on behalf of any of its workers
                    and for any payment or expense related to any claim by its
                    workers regarding participating in any employee benefit
                    plan. For Contractor’s workers performing services in state,
                    county, or local jurisdictions that mandate minimum levels
                    of paid sick time be made available to employees, Contractor
                    agrees to provide sick days as required under such statutes.
                    It is the sole and exclusive responsibility of Contractor to
                    track paid sick leave for its workers and meeting other
                    requirements of paid sick leave laws. Contractor agrees to
                    fully defend and indemnify Company for any allegations that
                    are asserted by Contractor’s worker that
                </p>

                <AgreementFooter page={6} />
            </Paper>

            {/* PAGE 7 */}
            <Paper className="ml-ic" showCertificate={false}>
                <p className="ml-ic-p ml-ic-noindent">
                    either Contractor or Company did not comply with these paid
                    sick leave laws. Operational Contractor’s workers shall not
                    be entitled to workers’ compensation, unemployment
                    insurance, vacation time, vacation pay, sick leave,
                    retirement benefits, health, disability or life insurance,
                    social security benefits or any other employee benefits from
                    Company or any Affiliate.
                </p>

                <p className="ml-ic-p">
                    <strong>
                        <u>Compliance with Law.</u>
                    </strong>{' '}
                    Operational Contractor agrees to comply with all federal,
                    state and local laws and employment laws, including without
                    limitation federal and state immigration laws, federal and
                    state background check laws, federal and state employment
                    laws, including but not limited to anti-discrimination,
                    anti-harassment, or anti-retaliation laws and regulations.
                    Operational Contractor shall be solely responsible for
                    compliance with the Immigration Reform and Control Act,
                    E-Verify obligations and other applicable immigration laws.
                    Contractor shall comply with the above-referenced laws and
                    all applicable federal, state, and local laws, including
                    without limitation laws governing employee leaves of
                    absence, all applicable workplace safety laws, all
                    applicable workplace benefits laws, all applicable
                    retaliation and whistleblower laws, the National Labor
                    Relations Act, the Fair Credit Reporting Act, all applicable
                    federal and state workers’ compensation laws, and all
                    applicable privacy and confidentiality laws. Contractor
                    acknowledges it is an equal opportunity employer and agrees
                    to comply with any and all requirements of federal, state,
                    or local laws regarding equal employment opportunity and
                    affirmative action. Operational Contractor agrees to comply
                    with all federal, state, and local laws regarding the
                    hiring, employment, retention, and advancement of qualified
                    protected veterans and qualified individuals with
                    disabilities. Operational Contractor will advise its workers
                    of their obligation to comply with all laws and policies
                    regarding safety, anti-harassment, anti-discrimination, and
                    anti-retaliation, and other policies applicable to the work
                    performed while assigned to Company. Contractor will provide
                    each of its worker with a copy of the policies and obtain a
                    signed acknowledgement form from each employee of receipt
                    and review of the policies and agreement to comply with
                    them. Operational Contractor agrees to comply with all
                    applicable wage and hour laws, including but not limited to
                    the Fair Labor Standards Act; federal, state, and local
                    obligations regarding providing notice of employee rights
                    and wage calculation; and other federal state, and local
                    wage payment laws, including laws related to meal and break
                    periods, minimum wage and overtime. Contractor must comply
                    with all federal, state, and local laws and regulations
                    regarding safety and report any and all accidents in
                    accordance with those laws and regulations. Any accident,
                    injury, or health and safety issue that involves an
                    emergency or that could pose a continuing hazard in the
                    workplace must be immediately reported by Contractor to
                    Company. Contractor agrees to comply with all requirements
                    of the Affordable Care Act for its workers.
                </p>

                <h2 className="ml-ic-sec">
                    <span>8.</span>
                    <u>Termination of Agreement.</u>
                </h2>

                <p className="ml-ic-p">
                    The parties acknowledge that Company shall monitor and, at
                    least annually, evaluate Contractor’s performance under this
                    Agreement and determine whether its continuation, a change
                    to its terms, or termination is in the best interest of
                    Company. Any failure by Company to monitor this Agreement
                    and Contractor’s performance hereunder consistently with
                    this Section shall not relieve Contractor from performing
                    Contractor’s duties and obligations under the Agreement.
                </p>

                <p className="ml-ic-p">
                    Either party may terminate this Agreement at any time,
                    without cause, by giving the other party written notice of
                    intention to terminate.
                </p>

                <AgreementFooter page={7} />
            </Paper>

            {/* PAGE 8 */}
            <Paper className="ml-ic" showCertificate={false}>
                <p className="ml-ic-p">
                    In its sole discretion, Company may terminate this Agreement
                    immediately and without notice if it is determined by
                    Company in its sole discretion that the Contractor breached
                    a material provision of this Agreement including, but not
                    limited to, the nature, kind and quality of Contractor’s
                    services, failure to maintain any and all necessary licenses
                    and insurance and/or Contractor’s services present concerns.
                </p>

                <p className="ml-ic-p">
                    Upon the termination of this Agreement, as provided herein,
                    or the termination date of this Agreement, whichever occurs
                    first, Contractor shall immediately cease rendering services
                    to Company unless specifically authorized in writing to do
                    so.
                </p>

                <h2 className="ml-ic-sec">
                    <span>9.</span>
                    <u>Indemnification.</u>
                </h2>

                <p className="ml-ic-p">
                    Contractor agrees to indemnify, defend, and/or hold harmless
                    Company and its affiliates and their officers, directors,
                    employees, agents, successors, and assigns against any and
                    all complaints, claims, losses, damages, obligations and
                    controversies made against the Company by reason of: (a) any
                    failure of or breach by Operational Contractor or any of its
                    workers to comply with any of the terms and conditions of
                    this Agreement, (b) acts or omissions of Contractor,
                    including the assigned workers to Company or any of its
                    workers, related to any claims for bodily injury to or death
                    of persons, or loss of, damage to or destruction of property
                    arising out of or related to the performance by Contractor,
                    including any of its workers, under this Agreement; (c) any
                    demand, claim, charge, suit or accusation of any kind of
                    direct or vicarious liability based on conduct of any kind
                    allegedly imputed to Company or any of Releasees as the
                    “employer” or “joint employer” of any of Contractor’s
                    employees/workers assigned to Company concerning any claim
                    brought under any federal, state, or local statute, law,
                    regulation, or ordinance, including, but not limited to, the
                    Arizona Labor Code, Title VII of the Civil Rights Act of
                    1964, the Americans with Disabilities Act, the Age
                    Discrimination in Employment Act, 42 U.S.C. sections 1981
                    and/or 1983, the Equal Pay Act of 1963, the Occupational
                    Safety and Health Act, the Fair Credit Reporting Act, the
                    Consolidated Omnibus Budget Reconciliation Act, the Family
                    and Medical Leave Act, the Fair Labor Standards Act, the
                    Employee Retirement Income Security Act, the Patient
                    Protection and Affordable Care Act, the U.S. Constitution,
                    all similar state and local statutory employment claims, and
                    any common law claims including, but not limited to, all
                    wage and hour claims including failure to pay overtime,
                    failure to provide meal and rest breaks, and all related
                    penalties, claims for breach of contract, breach of the
                    implied covenant of good faith and fair dealing, violation
                    of public policy, whistle blowing, negligent hiring,
                    supervision and/or retention, assault, battery, defamation,
                    false imprisonment, and tortious interference; (d) any
                    liability for premiums, contributions or taxes payable under
                    any workers’ compensation, unemployment compensation,
                    benefit, or tax withholding laws; (e) the negligence,
                    willful misconduct, or violation of law by any of its
                    workers assigned to Company in the performance of the
                    obligations under this Agreement; and/or (f) any claim or
                    allegation that any confidential information obtained by the
                    assigned workers infringes or violates any trademark,
                    patent, copyright, trade secret, or other intellectual
                    property or proprietary right of any third party. Company
                    and Releasees shall cooperate with Operational Contractor
                    and its counsel in the defense of any such claim or lawsuit
                    at Operational Contractor’s expense. Contractor agrees to
                    provide Company with notification within ten (10) days of
                    either the discovery of the occurrence upon which the claim
                    may be based or learning of the claim, whichever occurs
                    first.
                </p>

                <AgreementFooter page={8} />
            </Paper>

            {/* PAGE 9 */}
            <Paper className="ml-ic" showCertificate={false}>
                <h2 className="ml-ic-sec" style={{ marginTop: 0 }}>
                    <span>10.</span>
                    <u>Reserved Rights.</u>
                </h2>

                <p className="ml-ic-p ml-ic-noindent">
                    Company reserves to itself the right to add to or modify the
                    operational services that are to be provided pursuant to
                    this Agreement and to bring within the provisions of this
                    Agreement any additional services which it may hereafter
                    desire Operational Contractor to provide by giving to
                    Operational Contractor a writing setting forth the services
                    involved and other information Contractor may require in
                    order to perform Contractor’s functions under this
                    Agreement.
                </p>

                <h2 className="ml-ic-sec">
                    <span>11.</span>
                    <u>Notices.</u>
                </h2>

                <p className="ml-ic-p ml-ic-noindent">
                    Any notice, request, demand or other communication required
                    or permitted hereunder shall be deemed to be properly given
                    when delivered by hand, deposited in the United States mail,
                    postage prepaid, or delivered by any other mail carrier
                    (i.e., Federal Express) addressed as follows:
                </p>

                <div className="ml-ic-notice">
                    <div className="ml-ic-notice-row">
                        <span className="ml-ic-notice-letter">(a)</span>
                        <div>
                            <p>
                                In the case of the <strong>Company</strong>, to
                            </p>
                            <div className="ml-ic-addr">
                                <strong>4444 N. 7TH AVENUE LLC</strong>
                                <br />
                                4444 N. 7<sup>TH</sup> AVE.
                                <br />
                                PHOENIX, AZ 85013
                                <br />
                                TEL: (213)-252-4444
                                <br />
                                FAX: (213)-622-0144
                                <br />
                                E-mail: msatish@excelresidential.com
                            </div>
                        </div>
                    </div>

                    <div className="ml-ic-notice-row">
                        <span className="ml-ic-notice-letter">(b)</span>
                        <div style={{ flex: 1 }}>
                            <p>
                                In the case of{' '}
                                <strong>Operational Contractor</strong>, to:
                            </p>
                            <div className="ml-ic-addr">
                                <div className="ml-ic-field-row">
                                    <strong>
                                        NAME-
                                        <Req
                                            name="notice_name"
                                            party="employer"
                                        />
                                    </strong>
                                    <Field
                                        name="notice_name"
                                        party="employer"
                                        style={{ width: 280 }}
                                    />
                                </div>
                                <div
                                    className="ml-ic-field-row"
                                    style={{ marginTop: 4 }}
                                >
                                    <strong>
                                        ADRESS-
                                        <Req
                                            name="notice_address"
                                            party="employer"
                                        />
                                    </strong>
                                    <Field
                                        name="notice_address"
                                        party="employer"
                                        style={{ width: 280 }}
                                        maxLength={250}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <h2 className="ml-ic-sec">
                    <span>12.</span>
                    <u>Interpretation.</u>
                </h2>
                <p className="ml-ic-p ml-ic-noindent">
                    This Agreement reflects and contains all of the agreements,
                    understandings, representation, conditions, warranties and
                    covenants made between the parties hereto and expressly
                    supersedes any and all other agreements previously made by
                    same. Unless set forth herein, neither party shall be liable
                    for any representations made.
                </p>

                <h2 className="ml-ic-sec">
                    <span>13.</span>
                    <u>Amendments.</u>
                </h2>
                <p className="ml-ic-p ml-ic-noindent">
                    This Agreement may only be amended by a written instrument
                    duly executed by Company (acting through an authorized
                    director, officer or managing agent) and Operational
                    Contractor and duly captioned on its face as an “Amendment
                    to Independent Contractor Agreement.”
                </p>

                <h2 className="ml-ic-sec">
                    <span>14.</span>
                    <u>Construction.</u>
                </h2>
                <p className="ml-ic-p ml-ic-noindent">
                    Should any provision of this Agreement be declared or be
                    determined by any court to be illegal or invalid, the
                    validity of the remaining parts, terms, or provisions shall
                    not be affected thereby and said illegal or invalid part,
                    term or provision shall be deemed not to be a part of this
                    Agreement.
                </p>

                <h2 className="ml-ic-sec">
                    <span>15.</span>
                    <u>Entire Agreement.</u>
                </h2>
                <p className="ml-ic-p ml-ic-noindent">
                    This Agreement exclusively and completely states the rights,
                    duties and obligations of the parties and supersedes all
                    prior and contemporaneous representations, letters,
                    proposals, discussions and understandings by or between the
                    parties. This Agreement may only be amended in writing and
                    signed by both parties. The parties, by their
                    representatives signing below, agree with the terms of this
                    Agreement.
                </p>

                <AgreementFooter page={9} />
            </Paper>

            {/* PAGE 10 — SIGNATURES + AUDIT CERTIFICATE */}
            <Paper className="ml-ic">
                <h2 className="ml-ic-sec" style={{ marginTop: 0 }}>
                    <span>16.</span>
                    <u>Jurisdiction.</u>
                </h2>
                <p className="ml-ic-p ml-ic-noindent">
                    This Agreement shall be governed by the laws of the State of
                    Arizona.
                </p>

                <h2 className="ml-ic-sec">
                    <span>17.</span>
                    <u>Counterparts; Digital Signatures; Electronic Delivery.</u>
                </h2>
                <p className="ml-ic-p ml-ic-noindent">
                    If this Agreement or any documents or instruments executed
                    pursuant hereto is executed in counterparts, each is hereby
                    declared to be an original; all, however, shall constitute
                    but one and the same agreement. The parties agree to accept
                    a digital image (including but not limited to an image in
                    the form of a PDF, JPEG, or GIF file) of each such agreement
                    reflecting the execution of one or both of the parties, as a
                    true and correct original. In order to facilitate the
                    transaction contemplated herein, electronically mailed or
                    facsimiled signatures may be used in place of original
                    signatures on this Agreement. Each party intends to be bound
                    by the signatures on the electronically mailed or facsimiled
                    document, are aware that the other party will rely on such
                    signatures, and hereby waive any defenses to the enforcement
                    of the terms of this Agreement based on the form of
                    signature.
                </p>

                <div className="ml-ic-sig-block">
                    <div className="ml-ic-sig-org">4444 N. 7TH AVENUE LLC</div>

                    <div className="ml-ic-sig-row">
                        <span className="ml-ic-sig-lbl">DATED:</span>
                        <SignedDateField
                            party="employer"
                            style={{ width: 150, marginLeft: 18 }}
                        />
                        <span
                            className="ml-ic-sig-lbl"
                            style={{ marginLeft: 44 }}
                        >
                            By:
                            <Req name="__signature" party="employer" />
                        </span>
                        <SignatureField
                            party="employer"
                            style={{ flex: 1, marginLeft: 12 }}
                        />
                    </div>
                    <div className="ml-ic-sig-sub">
                        <div>
                            <Field
                                name="print_name"
                                party="employer"
                                style={{ width: 250 }}
                                placeholder="MS. MAGGIE SATISH"
                            />
                            <Req name="print_name" party="employer" />
                        </div>
                        <div style={{ marginTop: 4 }}>
                            <Field
                                name="title"
                                party="employer"
                                style={{ width: 250 }}
                                placeholder="HR Manager"
                            />
                            <Req name="title" party="employer" />
                        </div>
                    </div>

                    <div
                        className="ml-ic-sig-org"
                        style={{ marginTop: 42 }}
                    >
                        OPERATIONAL CONTRACTOR
                    </div>

                    <div className="ml-ic-sig-row">
                        <span className="ml-ic-sig-lbl">DATED:</span>
                        <SignedDateField
                            style={{ width: 150, marginLeft: 18 }}
                        />
                        <span
                            className="ml-ic-sig-lbl"
                            style={{ marginLeft: 44 }}
                        >
                            <Req name="__signature" />
                        </span>
                        <SignatureField style={{ flex: 1, marginLeft: 12 }} />
                    </div>
                    <div className="ml-ic-sig-sub">
                        <div>
                            <Field
                                name="contractor_print_name"
                                style={{ width: 250 }}
                                placeholder="Print Full Name"
                            />
                            <Req name="contractor_print_name" />
                        </div>
                    </div>
                </div>

                <AgreementFooter page={10} />
            </Paper>
        </>
    );
}

