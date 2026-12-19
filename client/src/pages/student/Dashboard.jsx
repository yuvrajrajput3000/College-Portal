import React, { useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import NoticeBoard from "../../components/Notices/NoticeBoard";
import CalendarSection from "./home/CalendarSection.jsx";
import CardsSection from "./home/CardsSection.jsx";
import FinancialGateSection from "./home/FinancialGateSection.jsx";
import LibrarySection from "./home/LibrarySection.jsx";
import ProfileSection from "./home/ProfileSection.jsx";
import TimelineSection from "./home/TimelineSection.jsx";
import TodayClassesSection from "./home/TodayClassesSection.jsx";
import "./home/home.css";

export default function Dashboard() {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date(2026, 4));
  const [selectedDateKey, setSelectedDateKey] = useState("2026-05-15");
  const currentMonth = currentDate
    .toLocaleDateString("en-US", { month: "short", year: "numeric" })
    .toUpperCase();

  const handlePrevMonth = () => {
    setCurrentDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1)
    );
  };

  const upcoming = useMemo(
    () => [
      {
        date: "15 May",
        event: "Exam form deadline",
        subject: "Exam",
        tag: "EXAMS",
      },
      {
        date: "18 May",
        event: "Assignment submission (DSA)",
        subject: "DSA",
        tag: "ACADEMIC",
      },
      {
        date: "22 May",
        event: "Unit test 2",
        subject: "Test",
        tag: "EVENT",
      },
    ],
    []
  );

  const pending = useMemo(
    () => [
      {
        title: "DSA Assignment 3",
        status: "Overdue 1D",
        due: "17 May",
        color: "text-rose-300",
        dot: "bg-rose-500",
        badge: "bg-rose-500/10 text-rose-300 border border-rose-500/20",
      },
      {
        title: "MA201 Homework Set 4",
        status: "Due Today",
        due: "18 May",
        color: "text-amber-300",
        dot: "bg-amber-500",
        badge: "bg-amber-500/10 text-amber-300 border border-amber-500/20",
      },
      {
        title: "OS Lab Record",
        status: "Pending",
        due: "20 May",
        color: "text-sky-300",
        dot: "bg-sky-500",
        badge: "bg-sky-500/10 text-sky-300 border border-sky-500/20",
      },
    ],
    []
  );

  const stats = [
    {
      label: "Yearly Attendance",
      value: "92.4%",
      desc: "+2.5% From Last Month",
      badge: "GOOD",
      tone: "success",
    },
    {
      label: "Current CGPA",
      value: "3.86",
      desc: "Science/CS Stream",
      badge: "TOP 5%",
      tone: "accent",
    },
    {
      label: "Fee Status",
      value: "Paid",
      desc: "Next Due: Aug 15",
      badge: "CLEARED",
      tone: "success",
    },
  ];

  const profile = {
    name: user?.name || "Alex Rivers",
    department: "Computer Science",
    yearLabel: "Year 3",
    email: user?.email || "alex@collegeportal.edu",
  };
  const header = {
    title: "Student Dashboard",
    semester: "Winter Semester 2024",
    program: "B.Tech Computer Science • Year 3",
  };
  const timelineEvents = [
    ...upcoming.map((item) => {
      const day = item.date.split(" ")[0].padStart(2, "0");
      return {
        id: item.event,
        title: item.event,
        dateLabel: item.date,
        dateKey: `2026-05-${day}`,
        category: item.tag,
      };
    }),
    {
      id: "annual-tech-symposium",
      title: "Annual Tech Symposium",
      dateLabel: "Nov 28",
      dateKey: "2026-11-28",
      category: "Event",
    },
  ];
  const eventsByDate = Object.fromEntries(
    timelineEvents.map((event) => [event.dateKey, [event]])
  );
  const libraryItems = [
    {
      id: "modern-os",
      title: "Modern OS",
      author: "Tanenbaum",
      statusLabel: "Active",
      dueLabel: "3 cycles left",
      progressPercent: 70,
    },
  ];

  const handleSelectTimelineEvent = (event) => {
    const [year, month] = event.dateKey.split("-").map(Number);
    setCurrentDate(new Date(year, month - 1));
    setSelectedDateKey(event.dateKey);
  };

  return (
    <div className="cp-home" data-calendar-month={currentMonth}>
      <div className="cp-home__inner">
        <header className="cp-home__page-header">
          <div className="cp-home__page-heading">
            <h1 className="cp-home__page-title">{header.title}</h1>
            <p className="cp-home__page-subtitle">
              <span>{header.semester}</span>
              <span className="cp-home__dot" aria-hidden="true">·</span>
              <span>{header.program}</span>
            </p>
          </div>
        </header>

        <div className="cp-home__layout">
          <ProfileSection
            profile={profile}
            semester={header.semester}
            metrics={stats.map((stat) => ({
              label: stat.label,
              value: stat.value,
              note: stat.desc,
              status: stat.badge,
              tone: stat.tone,
            }))}
          />

          <div className="cp-home__workspace-grid">
            <CalendarSection
              year={currentDate.getFullYear()}
              monthIndex={currentDate.getMonth()}
              selectedDateKey={selectedDateKey}
              eventsByDate={eventsByDate}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
              onSelectDate={setSelectedDateKey}
            />
            <TimelineSection
              events={timelineEvents}
              selectedDateKey={selectedDateKey}
              onSelectEvent={handleSelectTimelineEvent}
            />
            <div className="cp-home__side-column">
              <TodayClassesSection
                classes={[
                  {
                    id: "machine-learning",
                    time: "09:00 AM",
                    subject: "Machine Learning",
                    room: "LHC-102",
                  },
                  {
                    id: "cloud-computing",
                    time: "11:30 AM",
                    subject: "Cloud Computing",
                    room: "HALL 201",
                  },
                ]}
              />
              <LibrarySection items={libraryItems} />
            </div>
          </div>

          <CardsSection profile={profile} header={header} libraryItems={libraryItems} />

          <FinancialGateSection
            summary={{
              amount: "₹1,82,450",
              amountNumeric: 182450,
              balanceLabel: "Outstanding Account",
              description: "Tuition balance, fee ledger, and transaction sync",
            }}
          />

          <section className="cp-home__card cp-home__notice-card" aria-label="Notices">
            <NoticeBoard />
          </section>
        </div>

        <footer className="cp-home__footer">
          <div className="cp-home__footer-brand">
            <div className="cp-home__footer-lockup">
              <svg
                className="cp-home__footer-mark"
                viewBox="0 0 32 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M16 4L3 10.5L16 17L29 10.5L16 4Z" />
                <path d="M7.5 13V21.5C7.5 23.8 11.3 26 16 26C20.7 26 24.5 23.8 24.5 21.5V13" />
                <path d="M27.5 11.5V20.5" />
              </svg>
              <span className="cp-home__footer-name">College Portal</span>
            </div>
            <p className="cp-home__footer-copy">
              Unified academic workspace for schedules, library records, and semester finances.
            </p>
          </div>
          <div className="cp-home__footer-col">
            <h2 className="cp-home__footer-heading">Academic Support</h2>
            <ul className="cp-home__footer-list">
              <li><span className="cp-home__footer-info">IT Helpdesk</span></li>
              <li><span className="cp-home__footer-info">Library Services</span></li>
              <li><span className="cp-home__footer-info">Registrar Office</span></li>
            </ul>
          </div>
          <div className="cp-home__footer-col">
            <h2 className="cp-home__footer-heading">Direct Contact</h2>
            <ul className="cp-home__footer-list">
              <li><span className="cp-home__footer-info">support@collegeportal.edu</span></li>
              <li><span className="cp-home__footer-info cp-home__tabular">+1 (888) 123-4567</span></li>
              <li><span className="cp-home__footer-info">Campus Center, Block A</span></li>
            </ul>
          </div>
        </footer>
      </div>
    </div>
  );
}
