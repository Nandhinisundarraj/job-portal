"use client";

import { useEffect, useState } from "react";

const DASHBOARD_URL =
  process.env.NEXT_PUBLIC_DASHBOARD_URL || "http://localhost:5173";

function formatSalary(min, max) {
  if (min && max) {
    return `₹${min.toLocaleString("en-IN")} - ₹${max.toLocaleString("en-IN")}`;
  }

  if (min) return `From ₹${min.toLocaleString("en-IN")}`;
  if (max) return `Up to ₹${max.toLocaleString("en-IN")}`;

  return "Salary not specified";
}

function formatJobType(type) {
  if (!type) return "Not specified";

  return type
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function plainPreview(text) {
  if (!text) return "";

  return text
    .replace(/[#*_`>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function renderInline(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      part
    )
  );
}

function Description({ text }) {
  const lines = (text || "").split("\n");
  const blocks = [];
  let list = [];

  const flushList = () => {
    if (list.length) {
      blocks.push(<ul key={`ul-${blocks.length}`}>{list}</ul>);
      list = [];
    }
  };

  lines.forEach((raw, i) => {
    const line = raw.trim();

    if (!line) {
      flushList();
      return;
    }

    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    const bullet = line.match(/^[-*•]\s+(.*)$/);

    if (heading) {
      flushList();
      const Tag = `h${heading[1].length + 2}`;
      blocks.push(<Tag key={i}>{renderInline(heading[2])}</Tag>);
    } else if (bullet) {
      list.push(<li key={i}>{renderInline(bullet[1])}</li>);
    } else {
      flushList();
      blocks.push(<p key={i}>{renderInline(line)}</p>);
    }
  });

  flushList();

  if (blocks.length === 0) {
    return <p>No description available.</p>;
  }

  return <>{blocks}</>;
}

export default function JobsList({ jobs }) {
  const [viewJob, setViewJob] = useState(null);

  useEffect(() => {
    if (!viewJob) return;

    const handleKey = (event) => {
      if (event.key === "Escape") setViewJob(null);
    };

    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [viewJob]);

  const applyLink = (job) =>
    `${DASHBOARD_URL}/login?jobId=${encodeURIComponent(job.id)}`;

  return (
    <>
      <div className="public-jobs-grid">
        {jobs.map((job) => (
          <article className="public-job-card" key={job.id}>
            <div className="job-card-header">
              <div className="company-icon">▦</div>

              <div className="job-title-section">
                <h2>{job.title}</h2>
                <p>{job.company?.name || "Company"}</p>
              </div>

              <span className="job-type-badge">
                {formatJobType(job.type)}
              </span>
            </div>

            <p className="job-description">
              {plainPreview(job.description)}
            </p>

            <div className="job-meta">
              <span>⌖ {job.location || "Location not specified"}</span>
              <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
              <span>▦ {formatDate(job.createdAt)}</span>
            </div>

            {job.skills?.length > 0 && (
              <div className="job-skills">
                {job.skills.map((skill, index) => (
                  <span key={`${skill}-${index}`}>{skill}</span>
                ))}
              </div>
            )}

            <div className="job-card-footer">
              <span>{job._count?.applications || 0} applicants</span>

              <div className="job-card-actions">
                <button
                  type="button"
                  className="view-job-btn"
                  onClick={() => setViewJob(job)}
                >
                  View Details
                </button>

                <a href={applyLink(job)} className="apply-job-btn">
                  Apply Now
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      {viewJob && (
        <div
          className="job-modal-overlay"
          onClick={() => setViewJob(null)}
        >
          <div
            className="job-modal"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="job-modal-close"
              onClick={() => setViewJob(null)}
              aria-label="Close details"
            >
              ✕
            </button>

            <div className="job-modal-header">
              <h2>{viewJob.title}</h2>
              <span className="job-type-badge">
                {formatJobType(viewJob.type)}
              </span>
            </div>

            <p className="job-modal-company">
              ▦ {viewJob.company?.name || "Company"}
            </p>

            <div className="job-meta">
              <span>⌖ {viewJob.location || "Location not specified"}</span>
              <span>{formatSalary(viewJob.salaryMin, viewJob.salaryMax)}</span>
              <span>▦ Posted {formatDate(viewJob.createdAt)}</span>
            </div>

            <h4>Job Description</h4>
            <div className="job-modal-description">
              <Description text={viewJob.description} />
            </div>

            {viewJob.skills?.length > 0 && (
              <>
                <h4>Required Skills</h4>
                <div className="job-skills">
                  {viewJob.skills.map((skill, index) => (
                    <span key={`${skill}-${index}`}>{skill}</span>
                  ))}
                </div>
              </>
            )}

            <div className="job-modal-footer">
              <a href={applyLink(viewJob)} className="apply-job-btn">
                Apply Now
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}