'use client';

import { useState } from 'react';

const CURRENCIES = ['EUR', 'USD', 'GBP', 'BRL', 'CAD', 'AUD', 'SGD', 'CHF', 'SEK', 'NOK', 'DKK'];

const POSITIONING_LABELS = {
  below_market: { label: 'Below Market', color: 'bg-red-100 text-red-700' },
  at_market: { label: 'At Market', color: 'bg-green-100 text-green-700' },
  above_market: { label: 'Above Market', color: 'bg-blue-100 text-blue-700' },
};

const ASSESSMENT_LABELS = {
  competitive: { label: 'Competitive', color: 'text-green-600' },
  slightly_below_market: { label: 'Slightly Below Market', color: 'text-yellow-600' },
  significantly_below_market: { label: 'Significantly Below Market', color: 'text-red-600' },
  above_market: { label: 'Above Market', color: 'text-blue-600' },
  below_market: { label: 'Below Market', color: 'text-red-600' },
  realistic: { label: 'Realistic', color: 'text-green-600' },
  slightly_above_market: { label: 'Slightly Above Market', color: 'text-yellow-600' },
  significantly_above_market: { label: 'Significantly Above Market', color: 'text-red-600' },
};

function formatSalary(amount, currency) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function Badge({ value, map }) {
  const config = map[value] ?? { label: value, color: 'bg-gray-100 text-gray-700' };
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${config.color}`}>
      {config.label}
    </span>
  );
}

function ResultCard({ result, currency }) {
  const positioning = POSITIONING_LABELS[result.marketPositioning];

  return (
    <div className="mt-10 space-y-6">
      <div className="border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
        {/* Recommended range header */}
        <div className="bg-indigo-600 px-6 py-5 text-white">
          <p className="text-sm font-medium opacity-80 mb-1">Recommended Offer Range</p>
          <p className="text-3xl font-bold tracking-tight">
            {formatSalary(result.recommendedRange.min, currency)} –{' '}
            {formatSalary(result.recommendedRange.max, currency)}
          </p>
          {positioning && (
            <span
              className={`mt-2 inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                result.marketPositioning === 'below_market'
                  ? 'bg-red-200 text-red-800'
                  : result.marketPositioning === 'above_market'
                  ? 'bg-blue-200 text-blue-800'
                  : 'bg-green-200 text-green-800'
              }`}
            >
              {positioning.label}
            </span>
          )}
        </div>

        {/* Assessment grid */}
        <div className="grid grid-cols-2 divide-x divide-gray-100 border-b border-gray-100 bg-white">
          <div className="px-6 py-4">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
              Internal Range
            </p>
            <p className="text-sm font-medium text-gray-900">
              <span className={ASSESSMENT_LABELS[result.internalRangeAssessment]?.color ?? 'text-gray-700'}>
                {ASSESSMENT_LABELS[result.internalRangeAssessment]?.label ?? result.internalRangeAssessment}
              </span>
            </p>
          </div>
          <div className="px-6 py-4">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">
              Candidate Expectation
            </p>
            <p className="text-sm font-medium text-gray-900">
              <span
                className={
                  ASSESSMENT_LABELS[result.candidateExpectationAssessment]?.color ?? 'text-gray-700'
                }
              >
                {ASSESSMENT_LABELS[result.candidateExpectationAssessment]?.label ??
                  result.candidateExpectationAssessment}
              </span>
            </p>
          </div>
        </div>

        {/* Market context */}
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-100">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Market Context</p>
          <p className="text-sm text-gray-700 leading-relaxed">{result.marketContext}</p>
        </div>

        {/* Rationale */}
        <div className="px-6 py-4 border-b border-gray-100 bg-white">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Rationale</p>
          <p className="text-sm text-gray-700 leading-relaxed">{result.rationale}</p>
        </div>

        {/* Flags */}
        {result.flags && result.flags.length > 0 && (
          <div className="px-6 py-4 border-b border-gray-100 bg-amber-50">
            <p className="text-xs font-medium text-amber-700 uppercase tracking-wide mb-2">
              Flags to Consider
            </p>
            <ul className="space-y-1">
              {result.flags.map((flag, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-amber-800">
                  <span className="mt-0.5 shrink-0">⚠</span>
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recommendation */}
        <div className="px-6 py-5 bg-indigo-50">
          <p className="text-xs font-medium text-indigo-700 uppercase tracking-wide mb-2">
            Recruiter Recommendation
          </p>
          <p className="text-sm text-indigo-900 leading-relaxed">{result.recommendation}</p>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [form, setForm] = useState({
    jobTitle: '',
    region: '',
    currency: 'EUR',
    candidateExpectation: '',
    internalMin: '',
    internalMax: '',
    additionalContext: '',
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isValid =
    form.jobTitle.trim() &&
    form.region.trim() &&
    form.candidateExpectation &&
    form.internalMin &&
    form.internalMax;

  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-6 py-8">
          <h1 className="text-2xl font-bold text-gray-900">Salary Benchmarking Tool</h1>
          <p className="mt-1 text-sm text-gray-500">
            Generate a competitive offer recommendation aligned with local market data.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Role & Location */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
              Role &amp; Location
            </h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="jobTitle">
                Job Title
              </label>
              <input
                id="jobTitle"
                name="jobTitle"
                type="text"
                placeholder="e.g. Senior Software Engineer"
                value={form.jobTitle}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="region">
                Region / Location
              </label>
              <input
                id="region"
                name="region"
                type="text"
                placeholder="e.g. Amsterdam, Netherlands"
                value={form.region}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="currency">
                Currency
              </label>
              <select
                id="currency"
                name="currency"
                value={form.currency}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Salary Information */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
              Salary Information
            </h2>
            <div>
              <label
                className="block text-sm font-medium text-gray-700 mb-1"
                htmlFor="candidateExpectation"
              >
                Candidate&apos;s Salary Expectation ({form.currency})
              </label>
              <input
                id="candidateExpectation"
                name="candidateExpectation"
                type="number"
                placeholder="e.g. 90000"
                min="0"
                value={form.candidateExpectation}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="internalMin">
                  Internal Range — Min ({form.currency})
                </label>
                <input
                  id="internalMin"
                  name="internalMin"
                  type="number"
                  placeholder="e.g. 75000"
                  min="0"
                  value={form.internalMin}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="internalMax">
                  Internal Range — Max ({form.currency})
                </label>
                <input
                  id="internalMax"
                  name="internalMax"
                  type="number"
                  placeholder="e.g. 95000"
                  min="0"
                  value={form.internalMax}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Additional Context */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-4">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
              Additional Context
            </h2>
            <div>
              <label
                className="block text-sm font-medium text-gray-700 mb-1"
                htmlFor="additionalContext"
              >
                Relevant information{' '}
                <span className="font-normal text-gray-400">(optional)</span>
              </label>
              <textarea
                id="additionalContext"
                name="additionalContext"
                rows={5}
                placeholder={`e.g.\n- Strong technical interview performance, top 10% of candidates this quarter\n- Candidate has a competing offer from another company at €88,000\n- Recent offer made for the same role: €82,000\n- We need to close within 2 weeks`}
                value={form.additionalContext}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              />
              <p className="mt-1.5 text-xs text-gray-400">
                Include interview performance, competing offers, recent hires, urgency, or any other
                context that should influence the recommendation.
              </p>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={!isValid || loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold py-3 px-6 rounded-xl text-sm transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Analyzing…
              </span>
            ) : (
              'Generate Recommendation'
            )}
          </button>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
        </form>

        {result && <ResultCard result={result} currency={form.currency} />}
      </div>
    </main>
  );
}
