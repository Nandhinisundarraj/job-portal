import { getAllJobs } from "../../lib/api";
import JobsList from "./JobsList";
import "./jobs.css";

export const dynamic = "force-dynamic";

export default async function JobsPage({ searchParams }) {
  const params = await searchParams;

  const result = await getAllJobs({
    q: params?.q || "",
    location: params?.location || "",
    type: params?.type || "",
  });

  const jobs = result.data || [];

  return (
    <main className="public-jobs-page">
      <div className="public-jobs-container">
        <form action="/jobs" method="GET" className="jobs-search-bar">
          <input
            type="text"
            name="q"
            defaultValue={params?.q || ""}
            placeholder="Job title, skills, or keywords"
          />

          <input
            type="text"
            name="location"
            defaultValue={params?.location || ""}
            placeholder="Location"
          />

          <select name="type" defaultValue={params?.type || ""}>
            <option value="">All Job Types</option>
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="INTERNSHIP">Internship</option>
            <option value="REMOTE">Remote</option>
          </select>

          <button type="submit" className="search-jobs-btn">
            Search
          </button>

          <a href="/jobs" className="clear-jobs-btn">
            Clear
          </a>
        </form>

        <div className="jobs-heading">
          <h1>Available Jobs</h1>
          <p>{jobs.length} jobs found</p>
        </div>

        {jobs.length === 0 ? (
          <div className="no-jobs">
            <h2>No jobs found</h2>
            <p>Try changing your search filters.</p>
            <a href="/jobs">Clear Filters</a>
          </div>
        ) : (
          <JobsList jobs={jobs} />
        )}
      </div>
    </main>
  );
}