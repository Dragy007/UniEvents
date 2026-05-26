import { PrismaClient, UserRole, EventStatus, EventVisibility } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { v4 as uuid } from 'uuid';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ─── DEPARTMENTS ─────────────────────────────────────────
  const departments = await Promise.all([
    prisma.department.upsert({
      where: { code: 'CSE' },
      update: {},
      create: { name: 'Computer Science & Engineering', code: 'CSE', description: 'Department of Computer Science and Engineering' },
    }),
    prisma.department.upsert({
      where: { code: 'ECE' },
      update: {},
      create: { name: 'Electronics & Communication', code: 'ECE', description: 'Department of Electronics and Communication Engineering' },
    }),
    prisma.department.upsert({
      where: { code: 'ME' },
      update: {},
      create: { name: 'Mechanical Engineering', code: 'ME', description: 'Department of Mechanical Engineering' },
    }),
    prisma.department.upsert({
      where: { code: 'MBA' },
      update: {},
      create: { name: 'Business Administration', code: 'MBA', description: 'School of Business Administration' },
    }),
    prisma.department.upsert({
      where: { code: 'DS' },
      update: {},
      create: { name: 'Data Science', code: 'DS', description: 'Department of Data Science & AI' },
    }),
  ]);

  console.log(`  ✅ ${departments.length} departments created`);

  // ─── CATEGORIES ──────────────────────────────────────────
  const categories = await Promise.all([
    prisma.eventCategory.upsert({ where: { slug: 'technical' }, update: {}, create: { name: 'Technical', slug: 'technical', icon: 'tech' } }),
    prisma.eventCategory.upsert({ where: { slug: 'cultural' }, update: {}, create: { name: 'Cultural', slug: 'cultural', icon: 'culture' } }),
    prisma.eventCategory.upsert({ where: { slug: 'sports' }, update: {}, create: { name: 'Sports', slug: 'sports', icon: 'sports' } }),
    prisma.eventCategory.upsert({ where: { slug: 'academic' }, update: {}, create: { name: 'Academic', slug: 'academic', icon: 'academic' } }),
    prisma.eventCategory.upsert({ where: { slug: 'workshop' }, update: {}, create: { name: 'Workshop', slug: 'workshop', icon: 'workshop' } }),
    prisma.eventCategory.upsert({ where: { slug: 'seminar' }, update: {}, create: { name: 'Seminar', slug: 'seminar', icon: 'seminar' } }),
    prisma.eventCategory.upsert({ where: { slug: 'hackathon' }, update: {}, create: { name: 'Hackathon', slug: 'hackathon', icon: 'hackathon' } }),
    prisma.eventCategory.upsert({ where: { slug: 'social' }, update: {}, create: { name: 'Social', slug: 'social', icon: 'social' } }),
  ]);

  console.log(`  ✅ ${categories.length} categories created`);

  // ─── TAGS ────────────────────────────────────────────────
  const tagNames = ['AI/ML', 'Web Dev', 'Cybersecurity', 'Cloud', 'Blockchain', 'IoT', 'Robotics', 'Music', 'Dance', 'Photography', 'Cricket', 'Football', 'Debate', 'Quiz', 'Networking', 'Career'];
  const tags = await Promise.all(
    tagNames.map(name => {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      return prisma.eventTag.upsert({ where: { slug }, update: {}, create: { name, slug } });
    })
  );

  console.log(`  ✅ ${tags.length} tags created`);

  // ─── USERS ───────────────────────────────────────────────
  const passwordHash = await bcrypt.hash('Password123!', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@unievents.edu' },
    update: {
      name: 'System Admin',
      role: UserRole.SUPER_ADMIN,
      universityId: 'ADM001',
      emailVerified: true,
    },
    create: {
      email: 'admin@unievents.edu',
      passwordHash,
      name: 'System Admin',
      role: UserRole.SUPER_ADMIN,
      universityId: 'ADM001',
      emailVerified: true,
    },
  });

  const organizer = await prisma.user.upsert({
    where: { email: 'organizer@unievents.edu' },
    update: {
      name: 'Archi Rautela',
      role: UserRole.ORGANIZER,
      universityId: 'ORG001',
      departmentId: departments[0].id,
      bio: 'CS Department Event Coordinator | Tech enthusiast',
      emailVerified: true,
    },
    create: {
      email: 'organizer@unievents.edu',
      passwordHash,
      name: 'Archi Rautela',
      role: UserRole.ORGANIZER,
      universityId: 'ORG001',
      departmentId: departments[0].id,
      bio: 'CS Department Event Coordinator | Tech enthusiast',
      emailVerified: true,
    },
  });

  const faculty = await prisma.user.upsert({
    where: { email: 'faculty@unievents.edu' },
    update: {
      name: 'Dr. Rajesh Kumar',
      role: UserRole.FACULTY,
      universityId: 'FAC001',
      departmentId: departments[0].id,
      bio: 'Professor of Computer Science | AI Researcher',
      emailVerified: true,
    },
    create: {
      email: 'faculty@unievents.edu',
      passwordHash,
      name: 'Dr. Rajesh Kumar',
      role: UserRole.FACULTY,
      universityId: 'FAC001',
      departmentId: departments[0].id,
      bio: 'Professor of Computer Science | AI Researcher',
      emailVerified: true,
    },
  });

  const students = await Promise.all(
    [
      { email: 'akhil@unievents.edu', name: 'Akhil', uid: 'STU001', dept: 0 },
      { email: 'sneha@unievents.edu', name: 'Sneha Patel', uid: 'STU002', dept: 0 },
      { email: 'rahul@unievents.edu', name: 'Rahul Verma', uid: 'STU003', dept: 1 },
      { email: 'ananya@unievents.edu', name: 'Ananya Iyer', uid: 'STU004', dept: 4 },
      { email: 'vikram@unievents.edu', name: 'Vikram Singh', uid: 'STU005', dept: 2 },
    ].map(s =>
      prisma.user.upsert({
        where: { email: s.email },
        update: {
          name: s.name,
          role: UserRole.STUDENT,
          universityId: s.uid,
          departmentId: departments[s.dept].id,
          emailVerified: true,
        },
        create: {
          email: s.email,
          passwordHash,
          name: s.name,
          role: UserRole.STUDENT,
          universityId: s.uid,
          departmentId: departments[s.dept].id,
          emailVerified: true,
        },
      })
    )
  );

  console.log(`  ✅ ${2 + students.length} users created (admin, organizer, faculty, ${students.length} students)`);

  // ─── VENUES ──────────────────────────────────────────────
  const venues = await Promise.all([
    prisma.venue.upsert({
      where: { id: uuid() },
      update: {},
      create: { name: 'Main Auditorium', building: 'Central Block', floor: 0, capacity: 500, amenities: { projector: true, ac: true, mic: true, stage: true } },
    }),
    prisma.venue.upsert({
      where: { id: uuid() },
      update: {},
      create: { name: 'Seminar Hall A', building: 'CSE Block', floor: 2, capacity: 120, amenities: { projector: true, ac: true, whiteboard: true } },
    }),
    prisma.venue.upsert({
      where: { id: uuid() },
      update: {},
      create: { name: 'Open Air Theatre', building: 'Campus Ground', floor: 0, capacity: 1000, amenities: { stage: true, lighting: true } },
    }),
    prisma.venue.upsert({
      where: { id: uuid() },
      update: {},
      create: { name: 'Computer Lab 1', building: 'CSE Block', floor: 1, capacity: 60, amenities: { computers: 60, projector: true, ac: true } },
    }),
    prisma.venue.upsert({
      where: { id: uuid() },
      update: {},
      create: { name: 'Conference Room', building: 'Admin Block', floor: 3, capacity: 30, amenities: { projector: true, ac: true, videoConference: true } },
    }),
  ]);

  console.log(`  ✅ ${venues.length} venues created`);

  // ─── EVENTS ──────────────────────────────────────────────
  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const events = await Promise.all([
    prisma.event.upsert({
      where: { slug: 'techfest-2026-hackathon' },
      update: {
        title: 'TechFest 2026 — Annual Hackathon',
        description: 'The biggest annual hackathon at our university! 36-hour coding marathon with amazing prizes. Build innovative solutions to real-world problems. Teams of 2-4 members. Food, drinks, and mentorship provided throughout.',
        organizerId: organizer.id,
        departmentId: departments[0].id,
        status: EventStatus.PUBLISHED,
        visibility: EventVisibility.PUBLIC,
        categoryId: categories.find(c => c.slug === 'hackathon')!.id,
        startDate: new Date(nextWeek.getTime() + 2 * 24 * 60 * 60 * 1000),
        endDate: new Date(nextWeek.getTime() + 4 * 24 * 60 * 60 * 1000),
        location: 'Main Auditorium & Computer Labs',
        capacity: 200,
        isPaid: true,
        basePrice: 299,
        registrationDeadline: nextWeek,
      },
      create: {
        title: 'TechFest 2026 — Annual Hackathon',
        description: 'The biggest annual hackathon at our university! 36-hour coding marathon with amazing prizes. Build innovative solutions to real-world problems. Teams of 2-4 members. Food, drinks, and mentorship provided throughout.',
        slug: 'techfest-2026-hackathon',
        organizerId: organizer.id,
        departmentId: departments[0].id,
        status: EventStatus.PUBLISHED,
        visibility: EventVisibility.PUBLIC,
        categoryId: categories.find(c => c.slug === 'hackathon')!.id,
        startDate: new Date(nextWeek.getTime() + 2 * 24 * 60 * 60 * 1000),
        endDate: new Date(nextWeek.getTime() + 4 * 24 * 60 * 60 * 1000),
        location: 'Main Auditorium & Computer Labs',
        capacity: 200,
        isPaid: true,
        basePrice: 299,
        registrationDeadline: nextWeek,
      },
    }),
    prisma.event.upsert({
      where: { slug: 'ai-ml-workshop-zero-to-gpt' },
      update: {
        title: 'AI/ML Workshop — From Zero to GPT',
        description: 'A comprehensive 2-day workshop covering the fundamentals of AI and Machine Learning. Learn about neural networks, transformers, fine-tuning LLMs, and building real applications. Hands-on sessions with Python and PyTorch.',
        organizerId: faculty.id,
        departmentId: departments[0].id,
        status: EventStatus.PUBLISHED,
        visibility: EventVisibility.PUBLIC,
        categoryId: categories.find(c => c.slug === 'workshop')!.id,
        startDate: new Date(nextWeek.getTime() + 5 * 24 * 60 * 60 * 1000),
        endDate: new Date(nextWeek.getTime() + 7 * 24 * 60 * 60 * 1000),
        location: 'Seminar Hall A',
        capacity: 100,
        isPaid: false,
      },
      create: {
        title: 'AI/ML Workshop — From Zero to GPT',
        description: 'A comprehensive 2-day workshop covering the fundamentals of AI and Machine Learning. Learn about neural networks, transformers, fine-tuning LLMs, and building real applications. Hands-on sessions with Python and PyTorch.',
        slug: 'ai-ml-workshop-zero-to-gpt',
        organizerId: faculty.id,
        departmentId: departments[0].id,
        status: EventStatus.PUBLISHED,
        visibility: EventVisibility.PUBLIC,
        categoryId: categories.find(c => c.slug === 'workshop')!.id,
        startDate: new Date(nextWeek.getTime() + 5 * 24 * 60 * 60 * 1000),
        endDate: new Date(nextWeek.getTime() + 7 * 24 * 60 * 60 * 1000),
        location: 'Seminar Hall A',
        capacity: 100,
        isPaid: false,
      },
    }),
    prisma.event.upsert({
      where: { slug: 'cultural-night-rhythm-blues' },
      update: {
        title: 'Cultural Night — Rhythm & Blues',
        description: 'An evening of music, dance, and theatrical performances by student clubs. Featuring live band performances, classical dance, hip-hop crew showcase, stand-up comedy, and more!',
        organizerId: organizer.id,
        status: EventStatus.PUBLISHED,
        visibility: EventVisibility.PUBLIC,
        categoryId: categories.find(c => c.slug === 'cultural')!.id,
        startDate: new Date(nextMonth.getTime()),
        endDate: new Date(nextMonth.getTime() + 5 * 60 * 60 * 1000),
        location: 'Open Air Theatre',
        capacity: 800,
        isPaid: true,
        basePrice: 149,
      },
      create: {
        title: 'Cultural Night — Rhythm & Blues',
        description: 'An evening of music, dance, and theatrical performances by student clubs. Featuring live band performances, classical dance, hip-hop crew showcase, stand-up comedy, and more!',
        slug: 'cultural-night-rhythm-blues',
        organizerId: organizer.id,
        status: EventStatus.PUBLISHED,
        visibility: EventVisibility.PUBLIC,
        categoryId: categories.find(c => c.slug === 'cultural')!.id,
        startDate: new Date(nextMonth.getTime()),
        endDate: new Date(nextMonth.getTime() + 5 * 60 * 60 * 1000),
        location: 'Open Air Theatre',
        capacity: 800,
        isPaid: true,
        basePrice: 149,
      },
    }),
    prisma.event.upsert({
      where: { slug: 'cloud-computing-aws-seminar' },
      update: {
        title: 'Cloud Computing Seminar with AWS',
        description: 'Guest lecture by AWS Solutions Architect on building scalable applications in the cloud. Topics: EC2, Lambda, S3, DynamoDB, and architecting for millions of users.',
        organizerId: faculty.id,
        departmentId: departments[0].id,
        status: EventStatus.PUBLISHED,
        visibility: EventVisibility.PUBLIC,
        categoryId: categories.find(c => c.slug === 'seminar')!.id,
        startDate: new Date(nextWeek.getTime() + 10 * 24 * 60 * 60 * 1000),
        endDate: new Date(nextWeek.getTime() + 10 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000),
        location: 'Seminar Hall A',
        capacity: 120,
        isPaid: false,
      },
      create: {
        title: 'Cloud Computing Seminar with AWS',
        description: 'Guest lecture by AWS Solutions Architect on building scalable applications in the cloud. Topics: EC2, Lambda, S3, DynamoDB, and architecting for millions of users.',
        slug: 'cloud-computing-aws-seminar',
        organizerId: faculty.id,
        departmentId: departments[0].id,
        status: EventStatus.PUBLISHED,
        visibility: EventVisibility.PUBLIC,
        categoryId: categories.find(c => c.slug === 'seminar')!.id,
        startDate: new Date(nextWeek.getTime() + 10 * 24 * 60 * 60 * 1000),
        endDate: new Date(nextWeek.getTime() + 10 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000),
        location: 'Seminar Hall A',
        capacity: 120,
        isPaid: false,
      },
    }),
    prisma.event.upsert({
      where: { slug: 'inter-dept-cricket-2026' },
      update: {
        title: 'Inter-Department Cricket Tournament',
        description: 'Annual inter-department T20 cricket tournament. Register your department team (11+4 substitutes). Matches played over weekends. Trophy + cash prize for winners.',
        organizerId: organizer.id,
        status: EventStatus.PUBLISHED,
        visibility: EventVisibility.PUBLIC,
        categoryId: categories.find(c => c.slug === 'sports')!.id,
        startDate: new Date(nextMonth.getTime() + 5 * 24 * 60 * 60 * 1000),
        endDate: new Date(nextMonth.getTime() + 20 * 24 * 60 * 60 * 1000),
        location: 'University Cricket Ground',
        capacity: 150,
        isPaid: true,
        basePrice: 500,
      },
      create: {
        title: 'Inter-Department Cricket Tournament',
        description: 'Annual inter-department T20 cricket tournament. Register your department team (11+4 substitutes). Matches played over weekends. Trophy + cash prize for winners.',
        slug: 'inter-dept-cricket-2026',
        organizerId: organizer.id,
        status: EventStatus.PUBLISHED,
        visibility: EventVisibility.PUBLIC,
        categoryId: categories.find(c => c.slug === 'sports')!.id,
        startDate: new Date(nextMonth.getTime() + 5 * 24 * 60 * 60 * 1000),
        endDate: new Date(nextMonth.getTime() + 20 * 24 * 60 * 60 * 1000),
        location: 'University Cricket Ground',
        capacity: 150,
        isPaid: true,
        basePrice: 500,
      },
    }),
    prisma.event.upsert({
      where: { slug: 'web-dev-bootcamp-2026' },
      update: {
        title: 'Web Development Bootcamp',
        description: 'Intensive 3-day bootcamp on modern web development. Cover React, Next.js, Node.js, PostgreSQL, and deploy a full-stack app. Perfect for beginners and intermediate developers.',
        organizerId: organizer.id,
        departmentId: departments[0].id,
        status: EventStatus.PUBLISHED,
        visibility: EventVisibility.PUBLIC,
        categoryId: categories.find(c => c.slug === 'workshop')!.id,
        startDate: new Date(nextWeek.getTime() + 14 * 24 * 60 * 60 * 1000),
        endDate: new Date(nextWeek.getTime() + 17 * 24 * 60 * 60 * 1000),
        location: 'Computer Lab 1',
        capacity: 50,
        isPaid: true,
        basePrice: 199,
      },
      create: {
        title: 'Web Development Bootcamp',
        description: 'Intensive 3-day bootcamp on modern web development. Cover React, Next.js, Node.js, PostgreSQL, and deploy a full-stack app. Perfect for beginners and intermediate developers.',
        slug: 'web-dev-bootcamp-2026',
        organizerId: organizer.id,
        departmentId: departments[0].id,
        status: EventStatus.PUBLISHED,
        visibility: EventVisibility.PUBLIC,
        categoryId: categories.find(c => c.slug === 'workshop')!.id,
        startDate: new Date(nextWeek.getTime() + 14 * 24 * 60 * 60 * 1000),
        endDate: new Date(nextWeek.getTime() + 17 * 24 * 60 * 60 * 1000),
        location: 'Computer Lab 1',
        capacity: 50,
        isPaid: true,
        basePrice: 199,
      },
    }),
  ]);

  console.log(`  ✅ ${events.length} events created`);

  // ─── REGISTRATIONS ───────────────────────────────────────
  const registrations = await Promise.all(
    students.slice(0, 3).map(student =>
      prisma.registration.upsert({
        where: { eventId_userId: { eventId: events[0].id, userId: student.id } },
        update: { status: 'APPROVED' },
        create: {
          eventId: events[0].id,
          userId: student.id,
          status: 'APPROVED',
          qrCode: `UE-${uuid()}`,
        },
      })
    )
  );

  console.log(`  ✅ ${registrations.length} sample registrations created`);

  console.log('\n🎉 Seed completed successfully!\n');
  console.log('  Login credentials (all accounts):');
  console.log('  Password: Password123!\n');
  console.log('  Accounts:');
  console.log('  - admin@unievents.edu (Super Admin)');
  console.log('  - organizer@unievents.edu (Organizer)');
  console.log('  - faculty@unievents.edu (Faculty)');
  console.log('  - akhil@unievents.edu (Student)');
  console.log('  - sneha@unievents.edu (Student)');
}

main()
  .catch(e => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
