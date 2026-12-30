import {
    Field,
    Paper,
    Req,
    SignatureField,
    SignedDateField,
    useDocumentForm,
} from '@/components/onboarding-forms/paper';

const EMPLOYEE_POLICY = [
    'Employees that are scheduled to work more than five (5) hours must take a thirty (30) minute uninterrupted meal period, off the clock, that must begin before the end of the fifth hour of work. Employees are entitled to be relieved of all their duties and free to take care of personal matters during that time. Employees that have a Six (6) Hour Shift may voluntarily waive the meal period if they execute a Six-Hour Shift Meal Waiver Form. Employees working more than ten (10) hours are entitled to a second meal period before end of the tenth hour of work unless the employee voluntarily executes a Twelve-Hour (12) Shift Meal Waiver Form and has taken the first meal period.',
    'The Company provides a paid ten (10) minute rest period for every four (4) hours of work or major fraction thereof. An employee who works between three and a half (3 1/2) to six (6) hours is entitled to one (1) ten-minute break, an employee who works between six (6) to ten (10) hours is entitled to a second ten-minute break, and an employee who works between ten (10) and fourteen (14) hours is entitled to a third ten-minute break. An employee that works less than three and a half (3 1/2) hours is not entitled to receive a paid ten (10) minute rest period.',
    'Please check with your supervisor for the appropriate time to take meal and rest breaks.',
    'Meal periods and rest periods may not be waived to leave early, nor may they be consolidated for a longer rest or meal period. Employees are free to leave the work premises during their meal and rest periods.',
    'It is against Company policy for any employee to perform work during meal or rest periods. It is against Company policy to return to work before the end of a 30-minute meal period or ten-minute rest break. It is also against Company policy for employees to work \u201coff the clock,\u201d that is, perform work without recording it as time worked on their timesheets.',
    'If for any reason, an employee is prevented from taking one or more of their paid rest breaks, or if an employee is unable to take their 30-minute, duty-free meal period as required under this policy, the employee must promptly notify their direct supervisor or a member of management, in writing, of the late, short, interrupted, or missed meal period or rest break, including the reason the employee was unable to take their required meal period or rest break.',
    'The undersigned acknowledges that he or she has read and understands the foregoing Meal and Rest Period Policy.',
];

const CONTRACTOR_POLICY = [
    'Independent contractors that are scheduled to work more than five (5) hours must take a thirty (30) minute uninterrupted meal period, off the clock, that must begin before the end of the fifth hour of work. Independent contractors are entitled to be relieved of all their duties and free to take care of personal matters during that time. Independent contractors that have a Six (6) Hour Shift may voluntarily waive the meal period if they execute a Six-Hour Shift Meal Waiver Form. Independent contractors working more than ten (10) hours are entitled to a second meal period before end of the tenth hour of work unless the independent contractor voluntarily executes a Twelve-Hour (12) Shift Meal Waiver Form and has taken the first meal period.',
    'The Company provides a paid ten (10) minute rest period for every four (4) hours of work or major fraction thereof. An independent contractor who works between three and a half (3 1/2) to six (6) hours is entitled to one (1) ten-minute break, an independent contractor who works between six (6) to ten (10) hours is entitled to a second ten-minute break, and an independent contractor who works between ten (10) and fourteen (14) hours is entitled to a third ten-minute break. An independent contractor that works less than three and a half (3 1/2) hours is not entitled to receive a paid ten (10) minute rest period.',
    'Please check with your supervisor for the appropriate time to take meal and rest breaks.',
    'Meal periods and rest periods may not be waived to leave early, nor may they be consolidated for a longer rest or meal period. Independent contractors are free to leave the work premises during their meal and rest periods.',
    'It is against Company policy for any independent contractor to perform work during meal or rest periods. It is against Company policy to return to work before the end of a 30-minute meal period or ten-minute rest break. It is also against Company policy for independent contractors to work \u201coff the clock,\u201d that is, perform work without recording it as time worked on their timesheets.',
    'If for any reason, an independent contractor is prevented from taking one or more of their paid rest breaks, or if an independent contractor is unable to take their 30-minute, duty-free meal period as required under this policy, the independent contractor must promptly notify their direct supervisor or a member of management, in writing, of the late, short, interrupted, or missed meal period or rest break, including the reason the independent contractor was unable to take their required meal period or rest break.',
    'The undersigned acknowledges that he or she has read and understands the foregoing Meal and Rest Period Policy.',
];

/**
 * Meal and Rest Period Policy — replica of the paper acknowledgement.
 * Employee (EE) and Independent Contractor (IC) packets differ only in wording.
 */
export function MealRestPeriodPolicy() {
    const { variant } = useDocumentForm();
    const paragraphs =
        variant === 'contractor' ? CONTRACTOR_POLICY : EMPLOYEE_POLICY;
    const isContractor = variant === 'contractor';

    return (
        <Paper className={`mrp ${isContractor ? 'mrp-ic' : ''}`}>
            <h1 className="mrp-title">MEAL AND REST PERIOD POLICY</h1>
            {paragraphs.map((text) => (
                <p key={text.slice(0, 48)} className="mrp-para">
                    {text}
                </p>
            ))}

            <div className="mrp-row" style={{ marginTop: 26 }}>
                <span className="mrp-label">
                    Signature:
                    <Req name="__signature" />
                </span>
                <SignatureField style={{ width: 290 }} />
                <span className="mrp-label" style={{ marginLeft: 44 }}>
                    Date:
                </span>
                <SignedDateField style={{ width: 210 }} />
            </div>
            <div className="mrp-row" style={{ marginTop: 12 }}>
                <span className="mrp-label">
                    Print Name:
                    <Req name="print_name" />
                </span>
                <Field name="print_name" style={{ width: 276 }} />
            </div>
            <div className="mrp-rev">Rev_cc_02-2024_LVD</div>
        </Paper>
    );
}

