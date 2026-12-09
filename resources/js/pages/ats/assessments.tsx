import { Head, router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    Briefcase,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock,
    Copy,
    Download,
    FileUp,
    FolderOpen,
    Layers,
    Plus,
    Save,
    Search,
    Send,
    ShieldAlert,
    ShieldCheck,
    Shuffle,
    Trash2,
    Upload,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { GlassButton, GlassTabs } from '@/components/liquid-glass';
import { toast } from '@/components/liquid-glass/glass-toast';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AtsHeroBanner } from '@/layouts/ats-layout';

interface AssessmentSettingsData {
    total_marks: number;
    question_count: number;
    time_limit_minutes: number;
    passing_percentage: number;
    hard_percentage: number;
    shuffle_questions: boolean;
    shuffle_options: boolean;
    max_violations: number;
    auto_submit_on_cheat: boolean;
    strict_proctoring: boolean;
}

interface DepartmentItem {
    name: string;
    question_count: number;
    is_open_position: boolean;
}

interface QuestionItem {
    id: number;
    department: string;
    category: string;
    difficulty: 'easy' | 'medium' | 'hard';
    question_text: string;
    option_a: string;
    option_b: string;
    option_c: string;
    option_d: string;
    correct_option: 'A' | 'B' | 'C' | 'D';
    marks: number;
    is_active: boolean;
}

interface ViolationLog {
    type: string;
    message: string;
    timestamp: string;
}

interface CandidateAssessmentRow {
    ulid: string;
    candidate_name: string;
    email: string;
    position: string;
    property_name: string;
    source_portal: string;
    stage: string;
    invite_url: string | null;
    has_portal_account: boolean;
    attempt: {
        department: string | null;
        scored_marks: number;
        total_marks: number;
        percentage: number;
        passed: boolean;
        submitted: boolean;
        violations_count: number;
        flagged_for_cheating: boolean;
        auto_submitted_for_cheating: boolean;
        violation_logs: ViolationLog[];
    } | null;
}

interface Props {
    settings: AssessmentSettingsData;
    departments: DepartmentItem[];
    questions: QuestionItem[];
    candidates: CandidateAssessmentRow[];
    flashInviteLink: string | null;
}

type AssessmentTab = 'Question Banks' | 'Candidate Invites' | 'Exam Settings';
type DifficultyFilter = 'all' | 'hard' | 'medium' | 'easy';

const PAGE_SIZE = 12;

export default function AssessmentsPage({
    settings,
    departments,
    questions,
    candidates,
    flashInviteLink,
}: Props) {
    const [activeTab, setActiveTab] = useState<AssessmentTab>('Question Banks');
    const [selectedDepartment, setSelectedDepartment] = useState<string>('All');
    const [difficultyFilter, setDifficultyFilter] =
        useState<DifficultyFilter>('all');
    const [categoryFilter, setCategoryFilter] = useState<string>('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [page, setPage] = useState(1);

    const [copiedLink, setCopiedLink] = useState<string | null>(null);
    const [addOpen, setAddOpen] = useState(false);
    const [importOpen, setImportOpen] = useState(false);
    const [importDepartment, setImportDepartment] = useState<string>(
        departments[0]?.name ?? 'Property Manager',
    );
    const [importFile, setImportFile] = useState<File | null>(null);
    const [importing, setImporting] = useState(false);

    const settingsForm = useForm<AssessmentSettingsData>({
        total_marks: settings.total_marks,
        question_count: settings.question_count,
        time_limit_minutes: settings.time_limit_minutes,
        passing_percentage: settings.passing_percentage,
        hard_percentage: settings.hard_percentage,
        shuffle_questions: settings.shuffle_questions,
        shuffle_options: settings.shuffle_options,
        max_violations: settings.max_violations,
        auto_submit_on_cheat: settings.auto_submit_on_cheat,
        strict_proctoring: settings.strict_proctoring,
    });

    const questionForm = useForm({
        department: departments[0]?.name ?? 'Property Manager',
        category: 'General',
        difficulty: 'hard',
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_option: 'A',
        marks: 1,
    });

    const categoriesInDept = useMemo(() => {
        const set = new Set<string>();
        questions.forEach((q) => {
            if (
                selectedDepartment === 'All' ||
                q.department === selectedDepartment
            ) {
                set.add(q.category);
            }
        });
        return Array.from(set).sort();
    }, [questions, selectedDepartment]);

    const filteredQuestions = useMemo(() => {
        return questions.filter((q) => {
            if (
                selectedDepartment !== 'All' &&
                q.department !== selectedDepartment
            ) {
                return false;
            }
            if (
                difficultyFilter !== 'all' &&
                q.difficulty !== difficultyFilter
            ) {
                return false;
            }
            if (categoryFilter !== 'All' && q.category !== categoryFilter) {
                return false;
            }
            if (searchQuery.trim()) {
                const term = searchQuery.toLowerCase();
                return (
                    q.question_text.toLowerCase().includes(term) ||
                    q.category.toLowerCase().includes(term) ||
                    q.department.toLowerCase().includes(term) ||
                    q.option_a.toLowerCase().includes(term) ||
                    q.option_b.toLowerCase().includes(term) ||
                    q.option_c.toLowerCase().includes(term) ||
                    q.option_d.toLowerCase().includes(term)
                );
            }
            return true;
        });
    }, [
        questions,
        selectedDepartment,
        difficultyFilter,
        categoryFilter,
        searchQuery,
    ]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredQuestions.length / PAGE_SIZE),
    );
    const safePage = Math.min(page, totalPages);
    const paginatedQuestions = useMemo(() => {
        const start = (safePage - 1) * PAGE_SIZE;
        return filteredQuestions.slice(start, start + PAGE_SIZE);
    }, [filteredQuestions, safePage]);

    const hardCount = useMemo(
        () => filteredQuestions.filter((q) => q.difficulty === 'hard').length,
        [filteredQuestions],
    );

    const flaggedAttemptsCount = useMemo(
        () => candidates.filter((c) => c.attempt?.flagged_for_cheating).length,
        [candidates],
    );

    const handleCopy = (url: string) => {
        void navigator.clipboard?.writeText(url);
        setCopiedLink(url);
        toast.success('Candidate portal invite link copied.');
        setTimeout(() => setCopiedLink(null), 2000);
    };

    const handleApproveAndInvite = (ulid: string, candidateName: string) => {
        router.post(
            `/applications/${ulid}/approve-invite`,
            {},
            {
                preserveScroll: true,
                onSuccess: () =>
                    toast.success(
                        `Assessment invite generated for ${candidateName}.`,
                    ),
            },
        );
    };

    const handleSaveSettings = (e: React.FormEvent) => {
        e.preventDefault();
        settingsForm.post('/assessments/settings', {
            preserveScroll: true,
            onSuccess: () =>
                toast.success('Assessment rules & anti-cheat settings saved.'),
        });
    };

    const handleAddQuestion = (e: React.FormEvent) => {
        e.preventDefault();
        questionForm.post('/assessments/questions', {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('MCQ question added to department bank.');
                questionForm.reset(
                    'question_text',
                    'option_a',
                    'option_b',
                    'option_c',
                    'option_d',
                );
                setAddOpen(false);
            },
        });
    };

    const handleImport = (e: React.FormEvent) => {
        e.preventDefault();
        if (!importFile) {
            return;
        }
        setImporting(true);
        const data = new FormData();
        data.append('file', importFile);
        data.append('department', importDepartment);
        router.post('/assessments/questions/import', data, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(`Imported questions into ${importDepartment}.`);
                setImportOpen(false);
            },
            onFinish: () => {
                setImporting(false);
                setImportFile(null);
            },
        });
    };

    const selectDept = (dept: string) => {
        setSelectedDepartment(dept);
        setCategoryFilter('All');
        setPage(1);
        if (dept !== 'All') {
            setImportDepartment(dept);
            questionForm.setData('department', dept);
        }
    };

    const kpis = [
        {
            label: 'Total Question Bank',
            value: String(questions.length),
            meta: `${departments.length} departments / positions`,
            icon: Layers,
            bg: 'bg-sky-50 text-sky-700',
        },
        {
            label: 'Exam Questions & Marks',
            value: `${settings.question_count} Q / ${settings.total_marks} M`,
            meta: `Passing: ${settings.passing_percentage}%`,
            icon: ShieldCheck,
            bg: 'bg-emerald-50 text-emerald-700',
        },
        {
            label: 'Exam Timer',
            value: `${settings.time_limit_minutes} min`,
            meta: 'Auto-submits on timeout',
            icon: Clock,
            bg: 'bg-amber-50 text-amber-700',
        },
        {
            label: 'Tough Question Shuffle',
            value: `${settings.hard_percentage}% Hard`,
            meta: `${hardCount} tough MCQs in view`,
            icon: Shuffle,
            bg: 'bg-indigo-50 text-indigo-700',
        },
        {
            label: 'Strict Anti-Cheat',
            value: settings.strict_proctoring
                ? `${settings.max_violations} Strikes`
                : 'Disabled',
            meta: `${flaggedAttemptsCount} flagged attempt(s)`,
            icon: ShieldAlert,
            bg: 'bg-rose-50 text-rose-700',
        },
    ];

    return (
        <div>
            <Head title="Assessments" />

            <AtsHeroBanner
                badge="Exams"
                title="Assessments"
                subtitle="Manage department & open-position MCQ banks, randomize tough questions per attempt, enforce screenshot/copy locks, and invite approved candidates."
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <GlassButton
                            type="button"
                            size="sm"
                            tint={0.28}
                            icon={<Upload />}
                            iconPosition="start"
                            onClick={() => setImportOpen(true)}
                            className="text-white"
                        >
                            Import
                        </GlassButton>
                        <GlassButton
                            asChild
                            size="sm"
                            tint={0.28}
                            icon={<Download />}
                            iconPosition="start"
                            className="text-white"
                        >
                            <a
                                href={`/assessments/questions/export${selectedDepartment !== 'All' ? `?department=${encodeURIComponent(selectedDepartment)}` : ''}`}
                            >
                                Export CSV
                            </a>
                        </GlassButton>
                        <GlassButton
                            type="button"
                            size="sm"
                            material="tinted"
                            icon={<Plus />}
                            iconPosition="start"
                            onClick={() => setAddOpen(true)}
                            className="bg-amber-400 text-[#081726]"
                        >
                            Add Question
                        </GlassButton>
                    </div>
                }
            />

            <div className="ats-enter mx-auto w-full max-w-[1560px] space-y-5 px-5 py-5 sm:px-6">
                {/* Flash Invite Link Banner */}
                {flashInviteLink && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-emerald-900">
                        <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            <span>
                                Candidate approved! Share this one-time Password
                                Setup &amp; Assessment Link:
                            </span>
                            <code className="rounded-lg bg-white px-2.5 py-1 font-mono text-[11px] text-emerald-800">
                                {flashInviteLink}
                            </code>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => handleCopy(flashInviteLink)}
                            className="rounded-lg bg-emerald-700 text-xs font-semibold text-white hover:bg-emerald-800"
                        >
                            <Copy className="mr-1.5 h-3.5 w-3.5" />
                            {copiedLink === flashInviteLink
                                ? 'Copied!'
                                : 'Copy Invite Link'}
                        </Button>
                    </div>
                )}

                {/* Unified Overview Card + Interviews-Style Tab Bar */}
                <section className="ats-surface p-6">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        {kpis.map((kpi) => {
                            const Icon = kpi.icon;
                            return (
                                <div
                                    key={kpi.label}
                                    className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-semibold text-slate-500">
                                            {kpi.label}
                                        </span>
                                        <div
                                            className={`flex h-8 w-8 items-center justify-center rounded-lg ${kpi.bg}`}
                                        >
                                            <Icon
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        </div>
                                    </div>
                                    <p className="mt-2.5 font-mono text-xl font-bold tracking-tight text-slate-900">
                                        {kpi.value}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-slate-500">
                                        {kpi.meta}
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    {/* Liquid Glass Section Tabs */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                        <GlassTabs
                            aria-label="Assessment sections"
                            value={activeTab}
                            onValueChange={(value) =>
                                setActiveTab(
                                    value as
                                        | 'Question Banks'
                                        | 'Candidate Invites'
                                        | 'Exam Settings',
                                )
                            }
                            options={[
                                {
                                    value: 'Question Banks',
                                    label: `Question Banks (${questions.length})`,
                                },
                                {
                                    value: 'Candidate Invites',
                                    label: `Candidate Invites (${candidates.length})`,
                                },
                                {
                                    value: 'Exam Settings',
                                    label: 'Exam Rules & Anti-Cheat',
                                },
                            ]}
                        />
                    </div>
                </section>

                {/* TAB 1: MASTER-DETAIL DEPARTMENT & QUESTION BANK WORKSPACE */}
                {activeTab === 'Question Banks' && (
                    <div className="grid items-start gap-5 lg:grid-cols-[290px_minmax(0,1fr)]">
                        {/* Left Rail: Departments & Open Positions Directory */}
                        <aside className="ats-surface overflow-hidden lg:sticky lg:top-20">
                            <div className="border-b border-slate-100 px-4 py-3.5">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                                        Departments &amp; Positions
                                    </h2>
                                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                                        {departments.length}
                                    </span>
                                </div>
                                <p className="mt-1 text-[11px] text-slate-400">
                                    Auto-matched to each candidate&apos;s
                                    applied role.
                                </p>
                            </div>

                            <div className="space-y-1 p-2.5">
                                <button
                                    type="button"
                                    onClick={() => selectDept('All')}
                                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                                        selectedDepartment === 'All'
                                            ? 'bg-[#0B3B49] text-white shadow-xs'
                                            : 'text-slate-700 hover:bg-slate-100/80'
                                    }`}
                                >
                                    <span className="flex items-center gap-2.5">
                                        <FolderOpen className="h-4 w-4 shrink-0 opacity-80" />
                                        <span>All Departments</span>
                                    </span>
                                    <span
                                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                                            selectedDepartment === 'All'
                                                ? 'bg-white/20 text-white'
                                                : 'bg-slate-100 text-slate-600'
                                        }`}
                                    >
                                        {questions.length}
                                    </span>
                                </button>

                                {departments.map((dept) => {
                                    const active =
                                        selectedDepartment === dept.name;
                                    return (
                                        <button
                                            key={dept.name}
                                            type="button"
                                            onClick={() =>
                                                selectDept(dept.name)
                                            }
                                            className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs transition ${
                                                active
                                                    ? 'bg-[#0B3B49] font-semibold text-white shadow-xs'
                                                    : 'font-medium text-slate-700 hover:bg-slate-100/80'
                                            }`}
                                        >
                                            <div className="flex min-w-0 items-center gap-2.5">
                                                <Briefcase className="h-3.5 w-3.5 shrink-0 opacity-75" />
                                                <div className="min-w-0">
                                                    <p className="truncate">
                                                        {dept.name}
                                                    </p>
                                                    {dept.is_open_position && (
                                                        <span
                                                            className={`mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold ${
                                                                active
                                                                    ? 'text-emerald-300'
                                                                    : 'text-emerald-600'
                                                            }`}
                                                        >
                                                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                                            Open Position
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <span
                                                className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                                                    active
                                                        ? 'bg-white/20 text-white'
                                                        : 'bg-slate-100 text-slate-600'
                                                }`}
                                            >
                                                {dept.question_count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="border-t border-slate-100 p-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setImportOpen(true)}
                                    className="w-full rounded-xl text-xs font-semibold"
                                >
                                    <FileUp className="mr-1.5 h-3.5 w-3.5" />
                                    Bulk Import DOCX / CSV
                                </Button>
                            </div>
                        </aside>

                        {/* Right Panel: Structured Question Bank */}
                        <section className="ats-surface overflow-hidden">
                            {/* Toolbar */}
                            <div className="space-y-3 border-b border-slate-100 px-5 py-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h3 className="text-base font-bold text-slate-900">
                                            {selectedDepartment === 'All'
                                                ? 'All Department Questions'
                                                : selectedDepartment}
                                        </h3>
                                        <p className="text-xs text-slate-500">
                                            {filteredQuestions.length} matching
                                            MCQ question(s) · Correct answers
                                            highlighted in green
                                        </p>
                                    </div>
                                    <div className="relative w-full sm:w-72">
                                        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                        <Input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => {
                                                setSearchQuery(e.target.value);
                                                setPage(1);
                                            }}
                                            placeholder="Search questions or options..."
                                            className="h-9 rounded-xl pl-9 text-xs"
                                        />
                                    </div>
                                </div>

                                {/* Difficulty & Topic Filter Row */}
                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {(
                                            [
                                                {
                                                    id: 'all',
                                                    label: 'All Levels',
                                                },
                                                {
                                                    id: 'hard',
                                                    label: 'Hard (Tough)',
                                                },
                                                {
                                                    id: 'medium',
                                                    label: 'Medium',
                                                },
                                                { id: 'easy', label: 'Easy' },
                                            ] as const
                                        ).map((diff) => (
                                            <button
                                                key={diff.id}
                                                type="button"
                                                onClick={() => {
                                                    setDifficultyFilter(
                                                        diff.id,
                                                    );
                                                    setPage(1);
                                                }}
                                                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                                                    difficultyFilter === diff.id
                                                        ? 'bg-[#0B3B49] text-white'
                                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                                                }`}
                                            >
                                                {diff.label}
                                            </button>
                                        ))}
                                    </div>

                                    {categoriesInDept.length > 1 && (
                                        <select
                                            value={categoryFilter}
                                            onChange={(e) => {
                                                setCategoryFilter(
                                                    e.target.value,
                                                );
                                                setPage(1);
                                            }}
                                            className="h-8 max-w-60 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700"
                                        >
                                            <option value="All">
                                                All Topics (
                                                {categoriesInDept.length})
                                            </option>
                                            {categoriesInDept.map((cat) => (
                                                <option key={cat} value={cat}>
                                                    {cat}
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                </div>
                            </div>

                            {/* Question Cards */}
                            {paginatedQuestions.length === 0 ? (
                                <div className="p-14 text-center">
                                    <Layers className="mx-auto h-9 w-9 text-slate-300" />
                                    <p className="mt-3 text-sm font-semibold text-slate-800">
                                        No questions match your current filters
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Try clearing the search filter, or
                                        import a .docx / .csv bank for this
                                        department.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3 p-5">
                                    {paginatedQuestions.map((q, idx) => {
                                        const globalNumber =
                                            (safePage - 1) * PAGE_SIZE +
                                            idx +
                                            1;
                                        const optionsList: Array<{
                                            key: 'A' | 'B' | 'C' | 'D';
                                            text: string;
                                        }> = [
                                            { key: 'A', text: q.option_a },
                                            { key: 'B', text: q.option_b },
                                            { key: 'C', text: q.option_c },
                                            { key: 'D', text: q.option_d },
                                        ];

                                        return (
                                            <article
                                                key={q.id}
                                                className="group rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 transition-colors hover:border-slate-300"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="inline-flex h-6 min-w-8 items-center justify-center rounded-md bg-slate-200/80 px-1.5 font-mono text-[11px] font-bold text-slate-700">
                                                            Q{globalNumber}
                                                        </span>
                                                        <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-800 ring-1 ring-sky-200/70">
                                                            {q.department}
                                                        </span>
                                                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                                                            {q.category}
                                                        </span>
                                                        <span
                                                            className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                                                                q.difficulty ===
                                                                'hard'
                                                                    ? 'bg-rose-50 text-rose-700 ring-1 ring-rose-200/60'
                                                                    : q.difficulty ===
                                                                        'medium'
                                                                      ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/60'
                                                                      : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/60'
                                                            }`}
                                                        >
                                                            {q.difficulty}
                                                        </span>
                                                        <span className="font-mono text-[10px] font-semibold text-slate-400">
                                                            {q.marks}{' '}
                                                            {q.marks === 1
                                                                ? 'mark'
                                                                : 'marks'}
                                                        </span>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            router.delete(
                                                                `/assessments/questions/${q.id}`,
                                                                {
                                                                    preserveScroll: true,
                                                                    onSuccess:
                                                                        () =>
                                                                            toast.success(
                                                                                'Question deleted.',
                                                                            ),
                                                                },
                                                            )
                                                        }
                                                        className="rounded-lg p-1.5 text-slate-400 opacity-60 transition group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-600"
                                                        title="Delete question"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>

                                                <p className="mt-2.5 text-sm leading-relaxed font-semibold text-slate-900">
                                                    {q.question_text}
                                                </p>

                                                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                                                    {optionsList.map((opt) => {
                                                        const isCorrect =
                                                            q.correct_option ===
                                                            opt.key;
                                                        return (
                                                            <div
                                                                key={opt.key}
                                                                className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 text-xs ${
                                                                    isCorrect
                                                                        ? 'border-emerald-200 bg-emerald-50/70 font-semibold text-emerald-950'
                                                                        : 'border-slate-200/70 bg-white text-slate-600'
                                                                }`}
                                                            >
                                                                <span
                                                                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                                                                        isCorrect
                                                                            ? 'bg-emerald-600 text-white'
                                                                            : 'bg-slate-100 text-slate-500'
                                                                    }`}
                                                                >
                                                                    {opt.key}
                                                                </span>
                                                                <span className="flex-1 leading-snug">
                                                                    {opt.text}
                                                                </span>
                                                                {isCorrect && (
                                                                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Pagination Footer */}
                            {filteredQuestions.length > PAGE_SIZE && (
                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-xs text-slate-600">
                                    <span>
                                        Showing{' '}
                                        <strong>
                                            {(safePage - 1) * PAGE_SIZE + 1}–
                                            {Math.min(
                                                safePage * PAGE_SIZE,
                                                filteredQuestions.length,
                                            )}
                                        </strong>{' '}
                                        of{' '}
                                        <strong>
                                            {filteredQuestions.length}
                                        </strong>{' '}
                                        questions
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={safePage <= 1}
                                            onClick={() =>
                                                setPage((p) =>
                                                    Math.max(1, p - 1),
                                                )
                                            }
                                            className="h-8 rounded-lg px-2.5 text-xs"
                                        >
                                            <ChevronLeft className="mr-1 h-3.5 w-3.5" />
                                            Prev
                                        </Button>
                                        <span className="px-2 font-mono text-xs font-semibold">
                                            Page {safePage} / {totalPages}
                                        </span>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={safePage >= totalPages}
                                            onClick={() =>
                                                setPage((p) =>
                                                    Math.min(totalPages, p + 1),
                                                )
                                            }
                                            className="h-8 rounded-lg px-2.5 text-xs"
                                        >
                                            Next
                                            <ChevronRight className="ml-1 h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </section>
                    </div>
                )}

                {/* TAB 2: Candidate Invites & Anti-Cheat Results */}
                {activeTab === 'Candidate Invites' && (
                    <section className="ats-surface overflow-hidden">
                        {candidates.length === 0 ? (
                            <div className="p-12 text-center">
                                <p className="text-sm font-semibold text-slate-800">
                                    No applications submitted yet
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    Once candidates apply via /apply or a
                                    connected job portal, approve them here to
                                    generate their assessment login link.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        <tr>
                                            <th className="px-5 py-3.5">
                                                Candidate
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Position / Dept
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Stage
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Score &amp; Result
                                            </th>
                                            <th className="px-5 py-3.5">
                                                Anti-Cheat Proctoring
                                            </th>
                                            <th className="px-5 py-3.5 text-right">
                                                Action
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {candidates.map((row) => (
                                            <tr
                                                key={row.ulid}
                                                className="hover:bg-slate-50/70"
                                            >
                                                <td className="px-5 py-3.5">
                                                    <p className="font-semibold text-slate-900">
                                                        {row.candidate_name}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500">
                                                        {row.email}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <p className="font-medium text-slate-800">
                                                        {row.position}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500">
                                                        {row.property_name}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                                                        {row.stage}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    {row.attempt ? (
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="font-mono font-bold text-slate-900">
                                                                {
                                                                    row.attempt
                                                                        .scored_marks
                                                                }
                                                                /
                                                                {
                                                                    row.attempt
                                                                        .total_marks
                                                                }{' '}
                                                                (
                                                                {
                                                                    row.attempt
                                                                        .percentage
                                                                }
                                                                %)
                                                            </span>
                                                            <span
                                                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                                    row.attempt
                                                                        .passed
                                                                        ? 'bg-emerald-50 text-emerald-700'
                                                                        : row
                                                                                .attempt
                                                                                .submitted
                                                                          ? 'bg-rose-50 text-rose-700'
                                                                          : 'bg-amber-50 text-amber-700'
                                                                }`}
                                                            >
                                                                {row.attempt
                                                                    .passed
                                                                    ? 'Passed'
                                                                    : row
                                                                            .attempt
                                                                            .submitted
                                                                      ? 'Failed'
                                                                      : 'In Progress'}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-slate-400">
                                                            Not taken yet
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    {row.attempt ? (
                                                        row.attempt
                                                            .flagged_for_cheating ||
                                                        row.attempt
                                                            .violations_count >
                                                            0 ? (
                                                            <div className="space-y-1">
                                                                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700">
                                                                    <AlertTriangle className="h-3 w-3" />
                                                                    {
                                                                        row
                                                                            .attempt
                                                                            .violations_count
                                                                    }{' '}
                                                                    Violation(s)
                                                                    {row.attempt
                                                                        .auto_submitted_for_cheating
                                                                        ? ' · Auto-Locked'
                                                                        : ''}
                                                                </span>
                                                                {row.attempt
                                                                    .violation_logs
                                                                    .length >
                                                                    0 && (
                                                                    <p className="max-w-xs truncate text-[10px] text-rose-600">
                                                                        Last:{' '}
                                                                        {
                                                                            row
                                                                                .attempt
                                                                                .violation_logs[
                                                                                row
                                                                                    .attempt
                                                                                    .violation_logs
                                                                                    .length -
                                                                                    1
                                                                            ]
                                                                                .message
                                                                        }
                                                                    </p>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                                                <ShieldCheck className="h-3 w-3" />
                                                                Clean
                                                            </span>
                                                        )
                                                    ) : (
                                                        <span className="text-slate-400">
                                                            —
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="inline-flex items-center gap-2">
                                                        {row.invite_url && (
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() =>
                                                                    handleCopy(
                                                                        row.invite_url!,
                                                                    )
                                                                }
                                                                className="h-8 rounded-lg text-[11px]"
                                                            >
                                                                <Copy className="mr-1 h-3 w-3" />
                                                                {copiedLink ===
                                                                row.invite_url
                                                                    ? 'Copied'
                                                                    : 'Copy Link'}
                                                            </Button>
                                                        )}
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            onClick={() =>
                                                                handleApproveAndInvite(
                                                                    row.ulid,
                                                                    row.candidate_name,
                                                                )
                                                            }
                                                            className="h-8 rounded-lg bg-[#0B3B49] text-[11px] font-semibold text-white hover:bg-[#082c36]"
                                                        >
                                                            <Send className="mr-1 h-3 w-3" />
                                                            {row.has_portal_account
                                                                ? 'Re-Invite'
                                                                : 'Approve & Send Test'}
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                )}

                {/* TAB 3: Exam Rules, Marks & Anti-Cheat Settings */}
                {activeTab === 'Exam Settings' && (
                    <form
                        onSubmit={handleSaveSettings}
                        className="ats-surface overflow-hidden"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    Exam Rules, Scoring &amp; Anti-Cheat
                                    Proctoring
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    Configure question count, total marks, exam
                                    duration, passing threshold, tough-question
                                    shuffling, and cheating enforcement.
                                </p>
                            </div>
                            <Button
                                type="submit"
                                disabled={settingsForm.processing}
                                className="h-9 rounded-lg bg-[#0B3B49] px-4 text-xs font-semibold text-white hover:bg-[#082c36]"
                            >
                                <Save
                                    className="mr-1.5 h-3.5 w-3.5"
                                    aria-hidden="true"
                                />
                                {settingsForm.processing
                                    ? 'Saving...'
                                    : 'Save Settings'}
                            </Button>
                        </div>

                        <div className="grid gap-6 p-6 lg:grid-cols-2">
                            <div className="space-y-4 rounded-xl border border-slate-200/80 bg-slate-50/50 p-5">
                                <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                                    Scoring, Timer &amp; Difficulty Mix
                                </h3>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">
                                            Questions Per Exam
                                        </Label>
                                        <Input
                                            type="number"
                                            min={1}
                                            max={200}
                                            value={
                                                settingsForm.data.question_count
                                            }
                                            onChange={(e) =>
                                                settingsForm.setData(
                                                    'question_count',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className="rounded-lg bg-white"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">
                                            Total Marks
                                        </Label>
                                        <Input
                                            type="number"
                                            min={1}
                                            max={500}
                                            value={
                                                settingsForm.data.total_marks
                                            }
                                            onChange={(e) =>
                                                settingsForm.setData(
                                                    'total_marks',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className="rounded-lg bg-white"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">
                                            Time Limit (Minutes)
                                        </Label>
                                        <Input
                                            type="number"
                                            min={5}
                                            max={180}
                                            value={
                                                settingsForm.data
                                                    .time_limit_minutes
                                            }
                                            onChange={(e) =>
                                                settingsForm.setData(
                                                    'time_limit_minutes',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className="rounded-lg bg-white"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">
                                            Passing Score (%)
                                        </Label>
                                        <Input
                                            type="number"
                                            min={1}
                                            max={100}
                                            value={
                                                settingsForm.data
                                                    .passing_percentage
                                            }
                                            onChange={(e) =>
                                                settingsForm.setData(
                                                    'passing_percentage',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className="rounded-lg bg-white"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">
                                            Tough (Hard) Ratio (%)
                                        </Label>
                                        <Input
                                            type="number"
                                            min={0}
                                            max={100}
                                            value={
                                                settingsForm.data
                                                    .hard_percentage
                                            }
                                            onChange={(e) =>
                                                settingsForm.setData(
                                                    'hard_percentage',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className="rounded-lg bg-white"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label className="text-xs font-semibold">
                                            Max Cheating Strikes
                                        </Label>
                                        <Input
                                            type="number"
                                            min={1}
                                            max={20}
                                            value={
                                                settingsForm.data.max_violations
                                            }
                                            onChange={(e) =>
                                                settingsForm.setData(
                                                    'max_violations',
                                                    Number(e.target.value),
                                                )
                                            }
                                            className="rounded-lg bg-white"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 rounded-xl border border-slate-200/80 bg-slate-50/50 p-5">
                                <h3 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                                    Randomization &amp; Strict Anti-Cheat Shield
                                </h3>
                                <div className="space-y-3">
                                    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200/80 bg-white p-3.5 text-xs">
                                        <input
                                            type="checkbox"
                                            checked={
                                                settingsForm.data
                                                    .shuffle_questions
                                            }
                                            onChange={(e) =>
                                                settingsForm.setData(
                                                    'shuffle_questions',
                                                    e.target.checked,
                                                )
                                            }
                                            className="mt-0.5 h-4 w-4 rounded border-slate-300"
                                        />
                                        <span>
                                            <strong className="block text-slate-900">
                                                Randomize Questions Per Attempt
                                            </strong>
                                            <span className="text-slate-500">
                                                Every candidate gets a freshly
                                                shuffled set of tough &amp;
                                                standard questions from their
                                                department bank.
                                            </span>
                                        </span>
                                    </label>

                                    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200/80 bg-white p-3.5 text-xs">
                                        <input
                                            type="checkbox"
                                            checked={
                                                settingsForm.data
                                                    .shuffle_options
                                            }
                                            onChange={(e) =>
                                                settingsForm.setData(
                                                    'shuffle_options',
                                                    e.target.checked,
                                                )
                                            }
                                            className="mt-0.5 h-4 w-4 rounded border-slate-300"
                                        />
                                        <span>
                                            <strong className="block text-slate-900">
                                                Randomize A / B / C / D Options
                                            </strong>
                                            <span className="text-slate-500">
                                                Shuffles answer choices per
                                                question so answer keys cannot
                                                be shared.
                                            </span>
                                        </span>
                                    </label>

                                    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200/80 bg-white p-3.5 text-xs">
                                        <input
                                            type="checkbox"
                                            checked={
                                                settingsForm.data
                                                    .strict_proctoring
                                            }
                                            onChange={(e) =>
                                                settingsForm.setData(
                                                    'strict_proctoring',
                                                    e.target.checked,
                                                )
                                            }
                                            className="mt-0.5 h-4 w-4 rounded border-slate-300"
                                        />
                                        <span>
                                            <strong className="block text-slate-900">
                                                Strict Anti-Cheat &amp;
                                                Screenshot Lock
                                            </strong>
                                            <span className="text-slate-500">
                                                Enforces fullscreen mode, blocks
                                                copy/paste/right-click/DevTools,
                                                obscures screen on
                                                PrintScreen/Snipping Tool, and
                                                logs tab switches.
                                            </span>
                                        </span>
                                    </label>

                                    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200/80 bg-white p-3.5 text-xs">
                                        <input
                                            type="checkbox"
                                            checked={
                                                settingsForm.data
                                                    .auto_submit_on_cheat
                                            }
                                            onChange={(e) =>
                                                settingsForm.setData(
                                                    'auto_submit_on_cheat',
                                                    e.target.checked,
                                                )
                                            }
                                            className="mt-0.5 h-4 w-4 rounded border-slate-300"
                                        />
                                        <span>
                                            <strong className="block text-slate-900">
                                                Auto-Submit &amp; Disqualify on
                                                Max Strikes
                                            </strong>
                                            <span className="text-slate-500">
                                                Automatically locks and submits
                                                the exam once the candidate hits
                                                the configured violation limit.
                                            </span>
                                        </span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/60 px-6 py-3.5">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setActiveTab('Question Banks')}
                                className="rounded-lg text-xs"
                            >
                                Back to Question Banks
                            </Button>
                            <Button
                                type="submit"
                                size="sm"
                                disabled={settingsForm.processing}
                                className="rounded-lg bg-[#0B3B49] px-5 text-xs font-semibold text-white hover:bg-[#082c36]"
                            >
                                <Save
                                    className="mr-1.5 h-3.5 w-3.5"
                                    aria-hidden="true"
                                />
                                {settingsForm.processing
                                    ? 'Saving...'
                                    : 'Save Assessment & Proctoring Rules'}
                            </Button>
                        </div>
                    </form>
                )}
            </div>

            {/* Clean Bulk Import DOCX / CSV Dialog */}
            <Dialog open={importOpen} onOpenChange={setImportOpen}>
                <DialogContent className="max-w-lg rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>Bulk Import MCQ Question Bank</DialogTitle>
                        <DialogDescription>
                            Upload a Skills Assessment <code>.docx</code> or{' '}
                            <code>.csv</code> file to import questions directly
                            into a department or open position.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleImport} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold">
                                Target Department / Open Position *
                            </Label>
                            <Input
                                type="text"
                                value={importDepartment}
                                onChange={(e) =>
                                    setImportDepartment(e.target.value)
                                }
                                list="department-suggestions"
                                placeholder="e.g. Property Manager, Leasing Specialist"
                                required
                                className="rounded-lg"
                            />
                            <datalist id="department-suggestions">
                                {departments.map((d) => (
                                    <option key={d.name} value={d.name} />
                                ))}
                            </datalist>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold">
                                Assessment File (.docx or .csv) *
                            </Label>
                            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-7 text-center transition hover:border-slate-300 hover:bg-slate-50">
                                <Upload className="h-6 w-6 text-slate-400" />
                                <span className="mt-2 text-xs font-semibold text-slate-700">
                                    {importFile
                                        ? importFile.name
                                        : 'Click to select .docx or .csv file'}
                                </span>
                                <span className="mt-0.5 text-[11px] text-slate-400">
                                    Supports structured Skills Assessment DOCX
                                    or CSV (up to 10 MB)
                                </span>
                                <input
                                    type="file"
                                    accept=".csv,.txt,.docx"
                                    onChange={(e) =>
                                        setImportFile(
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                    className="hidden"
                                />
                            </label>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setImportOpen(false)}
                                className="rounded-lg"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={!importFile || importing}
                                className="rounded-lg bg-[#0B3B49] text-white hover:bg-[#082c36]"
                            >
                                <Upload className="mr-1.5 h-3.5 w-3.5" />
                                {importing
                                    ? 'Importing...'
                                    : 'Import Questions'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Add Single MCQ Question Dialog */}
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
                <DialogContent className="max-w-2xl rounded-2xl">
                    <DialogHeader>
                        <DialogTitle>Add New MCQ Question</DialogTitle>
                        <DialogDescription>
                            Add a multiple-choice question to any department or
                            open position bank.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleAddQuestion} className="space-y-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold">
                                    Department / Position *
                                </Label>
                                <Input
                                    type="text"
                                    list="department-suggestions"
                                    value={questionForm.data.department}
                                    onChange={(e) =>
                                        questionForm.setData(
                                            'department',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className="rounded-lg"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold">
                                    Topic / Category *
                                </Label>
                                <Input
                                    type="text"
                                    value={questionForm.data.category}
                                    onChange={(e) =>
                                        questionForm.setData(
                                            'category',
                                            e.target.value,
                                        )
                                    }
                                    required
                                    className="rounded-lg"
                                />
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold">
                                    Difficulty
                                </Label>
                                <select
                                    value={questionForm.data.difficulty}
                                    onChange={(e) =>
                                        questionForm.setData(
                                            'difficulty',
                                            e.target.value,
                                        )
                                    }
                                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs"
                                >
                                    <option value="easy">Easy</option>
                                    <option value="medium">Medium</option>
                                    <option value="hard">Hard (Tough)</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold">
                                    Correct Answer
                                </Label>
                                <select
                                    value={questionForm.data.correct_option}
                                    onChange={(e) =>
                                        questionForm.setData(
                                            'correct_option',
                                            e.target.value,
                                        )
                                    }
                                    className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs font-semibold"
                                >
                                    <option value="A">Option A</option>
                                    <option value="B">Option B</option>
                                    <option value="C">Option C</option>
                                    <option value="D">Option D</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-semibold">
                                    Marks
                                </Label>
                                <Input
                                    type="number"
                                    min={1}
                                    max={10}
                                    value={questionForm.data.marks}
                                    onChange={(e) =>
                                        questionForm.setData(
                                            'marks',
                                            Number(e.target.value),
                                        )
                                    }
                                    required
                                    className="rounded-lg"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold">
                                Question Text *
                            </Label>
                            <textarea
                                rows={2}
                                value={questionForm.data.question_text}
                                onChange={(e) =>
                                    questionForm.setData(
                                        'question_text',
                                        e.target.value,
                                    )
                                }
                                required
                                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs"
                            />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {(['a', 'b', 'c', 'd'] as const).map((letter) => (
                                <div key={letter} className="space-y-1">
                                    <Label className="text-xs font-semibold">
                                        Option {letter.toUpperCase()} *
                                    </Label>
                                    <Input
                                        type="text"
                                        value={
                                            questionForm.data[
                                                `option_${letter}`
                                            ]
                                        }
                                        onChange={(e) =>
                                            questionForm.setData(
                                                `option_${letter}`,
                                                e.target.value,
                                            )
                                        }
                                        required
                                        className="rounded-lg"
                                    />
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setAddOpen(false)}
                                className="rounded-lg"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={questionForm.processing}
                                className="rounded-lg bg-[#0B3B49] text-white hover:bg-[#082c36]"
                            >
                                Save Question
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
