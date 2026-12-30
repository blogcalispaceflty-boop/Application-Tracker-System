import { createContext, useContext } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import './onboarding-forms.css';

/**
 * Shared "paper document" primitives for digital onboarding forms.
 *
 * Every form is laid out on a fixed US-Letter sheet (816 x 1056 px @ 96dpi) so it looks
 * exactly like the original PDF. Values typed by the signer render in blue "pen" ink,
 * just like the employment application PDF. No highlight colours are shown.
 */

export type Party = 'employee' | 'employer';

export type FormValue = string | null | Array<string | null>;

export type FormValues = Record<string, FormValue>;

export interface AuditCertificateData {
    document_id: string;
    document_title: string;
    employee_name: string;
    employee_signed_at: string | null;
    employee_ip: string;
    employer_name: string | null;
    employer_signed_at: string | null;
    sha256: string | null;
}

export interface DocumentFormContextValue {
    variant: 'employee' | 'contractor';
    employeeData: FormValues;
    employerData: FormValues;
    setValue: (party: Party, name: string, value: string) => void;
    editable: Record<Party, boolean>;
    isRequired: (party: Party, name: string) => boolean;
    errors: Record<string, string>;
    signatures: Record<
        Party,
        { data: string | null; date: string | null; pending: boolean }
    >;
    audit: AuditCertificateData | null;
    onRequestSignature: (party: Party) => void;
}

export const BLUE_INK = '#1d4ed8';

const DocumentFormContext = createContext<DocumentFormContextValue | null>(
    null,
);

export const DocumentFormProvider = DocumentFormContext.Provider;

export function useDocumentForm(): DocumentFormContextValue {
    const ctx = useContext(DocumentFormContext);
    if (!ctx) {
        throw new Error('useDocumentForm must be used inside a document form.');
    }

    return ctx;
}

/** Read a (possibly indexed, e.g. `lived_in.2`) value from form data. */
export function readValue(data: FormValues, name: string): string {
    const [base, index] = name.split('.');
    const raw = data[base];
    if (index !== undefined) {
        return Array.isArray(raw) ? String(raw[Number(index)] ?? '') : '';
    }

    return raw === null || raw === undefined ? '' : String(raw);
}

export function Paper({
    children,
    className = '',
    style,
    showCertificate = true,
}: {
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
    showCertificate?: boolean;
}) {
    const ctx = useContext(DocumentFormContext);
    const audit = showCertificate ? (ctx?.audit ?? null) : null;

    return (
        <div
            className={`ob-paper ${audit ? 'ob-paper-has-cert' : ''} ${className}`}
            style={style}
        >
            {children}
            {audit && (
                <footer className="ob-cert-footer">
                    <div className="ob-cert">
                        <strong>Digital Signature Audit Certificate:</strong>{' '}
                        This {audit.document_title} was electronically completed
                        and signed by <strong>{audit.employee_name}</strong>
                        {audit.employee_signed_at ? (
                            <>
                                {' '}
                                on <strong>{audit.employee_signed_at}</strong>
                            </>
                        ) : null}{' '}
                        from IP{' '}
                        <span className="ob-cert-mono">{audit.employee_ip}</span>
                        .
                        {audit.employer_name && audit.employer_signed_at ? (
                            <>
                                {' '}
                                Counter-signed for Company by{' '}
                                <strong>{audit.employer_name}</strong> on{' '}
                                <strong>{audit.employer_signed_at}</strong>.
                            </>
                        ) : null}
                        <br />
                        Verification SHA-256:{' '}
                        <span className="ob-cert-mono">{audit.sha256}</span>
                        {' · '}Document ID:{' '}
                        <span className="ob-cert-mono">{audit.document_id}</span>
                    </div>
                </footer>
            )}
        </div>
    );
}

interface FieldProps {
    name: string;
    party?: Party;
    className?: string;
    style?: CSSProperties;
    type?: 'text' | 'email' | 'date' | 'tel';
    align?: 'left' | 'center';
    maxLength?: number;
    placeholder?: string;
    /** Render without the underline (when the PDF draws its own line). */
    bare?: boolean;
}

/** A fill-in line. Editable input when the party may edit, blue ink text otherwise. */
export function Field({
    name,
    party = 'employee',
    className = '',
    style,
    type = 'text',
    align = 'left',
    maxLength = 150,
    placeholder,
    bare = false,
}: FieldProps) {
    const ctx = useDocumentForm();
    const data = party === 'employee' ? ctx.employeeData : ctx.employerData;
    const value = readValue(data, name);
    const error = ctx.errors[`data.${name}`];
    const isEditable = ctx.editable[party];

    const displayValue =
        type === 'date' && value && !isEditable ? formatDate(value) : value;

    return (
        <span
            className={`ob-line ${bare ? 'ob-line-bare' : ''} ${error ? 'ob-line-error' : ''} ${className}`}
            style={style}
            title={error}
        >
            {isEditable ? (
                <input
                    data-ob-field={`${party}:${name}`}
                    type={type}
                    value={value}
                    maxLength={maxLength}
                    placeholder={placeholder}
                    aria-label={name.replace(/[_.]/g, ' ')}
                    aria-invalid={error ? true : undefined}
                    onChange={(e) => ctx.setValue(party, name, e.target.value)}
                    className="ob-input"
                    style={{ textAlign: align }}
                />
            ) : (
                <span className="ob-ink" style={{ textAlign: align }}>
                    {displayValue || '\u00a0'}
                </span>
            )}
            {isEditable && error && (
                <span className="ob-field-err" role="alert">
                    {error}
                </span>
            )}
        </span>
    );
}

/** Red asterisk rendered right beside a required field's label while editable. */
export function Req({
    name,
    party = 'employee',
}: {
    name: string;
    party?: Party;
}) {
    const ctx = useDocumentForm();
    if (!ctx.editable[party] || !ctx.isRequired(party, name)) {
        return null;
    }

    return (
        <span className="ob-req" aria-hidden="true">
            *
        </span>
    );
}

/** Inline red validation error rendered directly below a checkbox group. */
export function FieldError({
    name,
    party = 'employee',
}: {
    name: string;
    party?: Party;
}) {
    const ctx = useDocumentForm();
    const error = ctx.errors[`data.${name}`];
    if (!ctx.editable[party] || !error) {
        return null;
    }

    return (
        <span className="ob-group-err" role="alert">
            {error}
        </span>
    );
}

/** A square paper checkbox that behaves like a radio option for `name`. */
export function CheckBox({
    name,
    value,
    party = 'employee',
    label,
    className = '',
    labelClassName = '',
}: {
    name: string;
    value: string;
    party?: Party;
    label?: ReactNode;
    className?: string;
    labelClassName?: string;
}) {
    const ctx = useDocumentForm();
    const data = party === 'employee' ? ctx.employeeData : ctx.employerData;
    const checked = readValue(data, name) === value;
    const isEditable = ctx.editable[party];
    const error = ctx.errors[`data.${name}`];

    const toggle = () => {
        if (isEditable) {
            ctx.setValue(party, name, checked ? '' : value);
        }
    };

    return (
        <label
            className={`ob-check ${isEditable ? 'ob-check-editable' : ''} ${className}`}
        >
            <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                aria-label={typeof label === 'string' ? label : value}
                data-ob-field={`${party}:${name}`}
                disabled={!isEditable}
                onClick={toggle}
                className={`ob-box ${error ? 'ob-box-error' : ''}`}
            >
                {checked ? '\u2713' : ''}
            </button>
            {label !== undefined && (
                <span className={labelClassName}>{label}</span>
            )}
        </label>
    );
}

/** Signature line: shows the drawn e-signature (blue ink) or a "click to sign" tag. */
export function SignatureField({
    party = 'employee',
    className = '',
    style,
}: {
    party?: Party;
    className?: string;
    style?: CSSProperties;
}) {
    const ctx = useDocumentForm();
    const signature = ctx.signatures[party];
    const isEditable = ctx.editable[party];
    const error = ctx.errors.signature_data;

    return (
        <span
            className={`ob-line ob-sign ${isEditable && error ? 'ob-line-error' : ''} ${className}`}
            style={style}
        >
            {signature.data ? (
                <button
                    type="button"
                    disabled={!isEditable}
                    onClick={() => ctx.onRequestSignature(party)}
                    className="ob-sign-btn"
                    aria-label="Signature"
                >
                    <img
                        src={signature.data}
                        alt={`${party} signature`}
                        className="ob-sign-img"
                    />
                </button>
            ) : isEditable ? (
                <button
                    type="button"
                    data-ob-field={`${party}:__signature`}
                    onClick={() => ctx.onRequestSignature(party)}
                    className="ob-sign-tag"
                >
                    Click to sign
                </button>
            ) : (
                <span className="ob-ink">{'\u00a0'}</span>
            )}
            {isEditable && error && (
                <span className="ob-field-err" role="alert">
                    {error}
                </span>
            )}
        </span>
    );
}

/** Date signed: auto-filled with the signing date (like DocuSign "Date Signed"). */
export function SignedDateField({
    party = 'employee',
    className = '',
    style,
}: {
    party?: Party;
    className?: string;
    style?: CSSProperties;
}) {
    const ctx = useDocumentForm();
    const signature = ctx.signatures[party];

    return (
        <span className={`ob-line ${className}`} style={style}>
            <span className="ob-ink" style={{ textAlign: 'center' }}>
                {signature.date ?? '\u00a0'}
            </span>
        </span>
    );
}

function formatDate(value: string): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

    return match ? `${match[2]}/${match[3]}/${match[1]}` : value;
}

/** Kept as a no-op export; styles are loaded via onboarding-forms.css. */
export function PaperStyles() {
    return null;
}
