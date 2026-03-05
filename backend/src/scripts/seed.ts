import { pool } from '../config/db';

async function seed() {
  try {
    console.log('Seeding database...');

    // Clear existing data first
    await pool.execute('DELETE FROM videos');
    await pool.execute('DELETE FROM sections');
    await pool.execute('DELETE FROM subjects');
    console.log('Cleared existing data');

    // Insert Apna College Web Development Course
    const [subjectResult]: any = await pool.execute(
      `INSERT INTO subjects (title, slug, description, is_published) 
       VALUES (?, ?, ?, ?)`,
      ['Web Development Course - Apna College', 'apna-college-web-dev', 'Complete web development course by Apna College covering HTML, CSS, JavaScript and more', true]
    );
    const subjectId = subjectResult.insertId;
    console.log('Created subject:', subjectId);

    // Insert sections
    const [section1Result]: any = await pool.execute(
      `INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)`,
      [subjectId, 'HTML - Complete Tutorial', 1]
    );
    const section1Id = section1Result.insertId;

    const [section2Result]: any = await pool.execute(
      `INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)`,
      [subjectId, 'CSS - Complete Tutorial', 2]
    );
    const section2Id = section2Result.insertId;

    const [section3Result]: any = await pool.execute(
      `INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)`,
      [subjectId, 'JavaScript - Complete Tutorial', 3]
    );
    const section3Id = section3Result.insertId;

    console.log('Created sections:', section1Id, section2Id, section3Id);

    // Apna College HTML Videos
    const videos1 = [
      {
        title: 'HTML Tutorial - Introduction to HTML',
        url: 'https://www.youtube.com/watch?v=HcOc7P5BMi4',
        order: 1,
        duration: 600
      },
      {
        title: 'HTML Tutorial - Basic Tags',
        url: 'https://www.youtube.com/watch?v=BsDoLVMnmZs',
        order: 2,
        duration: 900
      },
      {
        title: 'HTML Tutorial - Forms and Input Tags',
        url: 'https://www.youtube.com/watch?v=2QR11oDukn4',
        order: 3,
        duration: 1200
      },
      {
        title: 'HTML Tutorial - Tables and Lists',
        url: 'https://www.youtube.com/watch?v=a_iQb1lnAEQ',
        order: 4,
        duration: 800
      }
    ];

    for (const video of videos1) {
      await pool.execute(
        `INSERT INTO videos (section_id, title, youtube_url, order_index, duration_seconds) 
         VALUES (?, ?, ?, ?, ?)`,
        [section1Id, video.title, video.url, video.order, video.duration]
      );
    }

    // Apna College CSS Videos
    const videos2 = [
      {
        title: 'CSS Tutorial - Introduction to CSS',
        url: 'https://www.youtube.com/watch?v=ua24185-rcw',
        order: 1,
        duration: 700
      },
      {
        title: 'CSS Tutorial - Colors, Backgrounds and Borders',
        url: 'https://www.youtube.com/watch?v=ArUL-He_AN0',
        order: 2,
        duration: 1000
      },
      {
        title: 'CSS Tutorial - Box Model and Display Property',
        url: 'https://www.youtube.com/watch?v=5koxb4JaDqc',
        order: 3,
        duration: 1100
      },
      {
        title: 'CSS Tutorial - Flexbox Tutorial',
        url: 'https://www.youtube.com/watch?v=4ykAepA8-qs',
        order: 4,
        duration: 1300
      }
    ];

    for (const video of videos2) {
      await pool.execute(
        `INSERT INTO videos (section_id, title, youtube_url, order_index, duration_seconds) 
         VALUES (?, ?, ?, ?, ?)`,
        [section2Id, video.title, video.url, video.order, video.duration]
      );
    }

    // Apna College JavaScript Videos
    const videos3 = [
      {
        title: 'JavaScript Tutorial - Introduction to JavaScript',
        url: 'https://www.youtube.com/watch?v=ajdRvxDWH4w',
        order: 1,
        duration: 800
      },
      {
        title: 'JavaScript Tutorial - Variables and Data Types',
        url: 'https://www.youtube.com/watch?v=I5srD7n9fuE',
        order: 2,
        duration: 1200
      },
      {
        title: 'JavaScript Tutorial - Operators and Conditionals',
        url: 'https://www.youtube.com/watch?v=Zg4-uSjxosE',
        order: 3,
        duration: 1000
      },
      {
        title: 'JavaScript Tutorial - Loops and Strings',
        url: 'https://www.youtube.com/watch?v=U7Z2kfZdAfw',
        order: 4,
        duration: 1100
      }
    ];

    for (const video of videos3) {
      await pool.execute(
        `INSERT INTO videos (section_id, title, youtube_url, order_index, duration_seconds) 
         VALUES (?, ?, ?, ?, ?)`,
        [section3Id, video.title, video.url, video.order, video.duration]
      );
    }

    console.log('Created Apna College videos');

    // Insert another subject - Delta Batch
    const [subject2Result]: any = await pool.execute(
      `INSERT INTO subjects (title, slug, description, is_published) 
       VALUES (?, ?, ?, ?)`,
      ['C++ Programming - Apna College', 'apna-college-cpp', 'Complete C++ programming course by Apna College', true]
    );
    const subject2Id = subject2Result.insertId;

    const [section4Result]: any = await pool.execute(
      `INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)`,
      [subject2Id, 'C++ Fundamentals', 1]
    );
    const section4Id = section4Result.insertId;

    const videos4 = [
      {
        title: 'C++ Tutorial - Introduction to C++',
        url: 'https://www.youtube.com/watch?v=j8nAHeVKL08',
        order: 1,
        duration: 900
      },
      {
        title: 'C++ Tutorial - Variables and Data Types',
        url: 'https://www.youtube.com/watch?v=8C4k8-8LV6o',
        order: 2,
        duration: 1100
      },
      {
        title: 'C++ Tutorial - Operators in C++',
        url: 'https://www.youtube.com/watch?v=4fP3ZdW5w2o',
        order: 3,
        duration: 1000
      }
    ];

    for (const video of videos4) {
      await pool.execute(
        `INSERT INTO videos (section_id, title, youtube_url, order_index, duration_seconds) 
         VALUES (?, ?, ?, ?, ?)`,
        [section4Id, video.title, video.url, video.order, video.duration]
      );
    }

    // ── Java Course ──────────────────────────────────────────
    const [javaSubjectResult]: any = await pool.execute(
      `INSERT INTO subjects (title, slug, description, is_published) VALUES (?, ?, ?, ?)`,
      ['Java Complete Course - Apna College', 'apna-college-java', 'Complete Java programming course by Apna College covering basics to advanced OOP', true]
    );
    const javaSubjectId = javaSubjectResult.insertId;

    // Section 1 – Java Basics
    const [jSec1]: any = await pool.execute(
      `INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)`,
      [javaSubjectId, 'Java Basics', 1]
    );
    const jSec1Id = jSec1.insertId;

    // Section 2 – OOP Concepts
    const [jSec2]: any = await pool.execute(
      `INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)`,
      [javaSubjectId, 'OOP Concepts', 2]
    );
    const jSec2Id = jSec2.insertId;

    // Section 3 – Arrays & Strings
    const [jSec3]: any = await pool.execute(
      `INSERT INTO sections (subject_id, title, order_index) VALUES (?, ?, ?)`,
      [javaSubjectId, 'Arrays & Strings', 3]
    );
    const jSec3Id = jSec3.insertId;

    // Java Basics videos — Apna College Java Full Course (LusTv0RlnSU playlist)
    const javaBasicsVideos = [
      { title: 'Introduction to Java | Lecture 1', url: 'https://www.youtube.com/watch?v=yRpLlJmRo2w', order: 1, duration: 900 },
      { title: 'Variables in Java | Input Output | Lecture 2', url: 'https://www.youtube.com/watch?v=LusTv0RlnSU', order: 2, duration: 1100 },
      { title: 'Conditional Statements | If-else, Switch | Lecture 3', url: 'https://www.youtube.com/watch?v=I5srDu75h_M', order: 3, duration: 1200 },
      { title: 'Loops in Java | Lecture 4', url: 'https://www.youtube.com/watch?v=0r1SfRoLuzU', order: 4, duration: 1300 },
      { title: '9 Best Patterns Questions in Java | Lecture 5', url: 'https://www.youtube.com/watch?v=GjHNGM7KN3w', order: 5, duration: 1400 },
    ];

    for (const v of javaBasicsVideos) {
      await pool.execute(
        `INSERT INTO videos (section_id, title, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?)`,
        [jSec1Id, v.title, v.url, v.order, v.duration]
      );
    }

    // OOP videos
    const oopVideos = [
      { title: 'Classes & Objects in Java', url: 'https://www.youtube.com/watch?v=BSVKUk58K6U', order: 1, duration: 1400 },
      { title: 'Constructors in Java', url: 'https://www.youtube.com/watch?v=9sJoXfxDCqo', order: 2, duration: 1100 },
      { title: 'Inheritance in Java', url: 'https://www.youtube.com/watch?v=IeTMHMBPwVQ', order: 3, duration: 1500 },
      { title: 'Polymorphism in Java', url: 'https://www.youtube.com/watch?v=ihMim3lPt9s', order: 4, duration: 1300 },
      { title: 'Abstraction & Interfaces', url: 'https://www.youtube.com/watch?v=_WpnFhlonsc', order: 5, duration: 1200 },
    ];

    for (const v of oopVideos) {
      await pool.execute(
        `INSERT INTO videos (section_id, title, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?)`,
        [jSec2Id, v.title, v.url, v.order, v.duration]
      );
    }

    // Arrays & Strings videos
    const arraysVideos = [
      { title: 'Arrays in Java', url: 'https://www.youtube.com/watch?v=n60Dn0UsbEk', order: 1, duration: 1400 },
      { title: 'Multidimensional Arrays', url: 'https://www.youtube.com/watch?v=iSmHMPfWQGI', order: 2, duration: 1100 },
      { title: 'Strings in Java', url: 'https://www.youtube.com/watch?v=kRY8nSNHFlA', order: 3, duration: 1300 },
      { title: 'String Methods', url: 'https://www.youtube.com/watch?v=oR0GsrBFoic', order: 4, duration: 1200 },
    ];

    for (const v of arraysVideos) {
      await pool.execute(
        `INSERT INTO videos (section_id, title, youtube_url, order_index, duration_seconds) VALUES (?, ?, ?, ?, ?)`,
        [jSec3Id, v.title, v.url, v.order, v.duration]
      );
    }

    console.log('Created Apna College Java course');
    // ─────────────────────────────────────────────────────────

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
