import { ForbiddenException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { AuditService } from '../modules/audit/audit.service';
import { AcademicService } from '../modules/academic/academic.service';
import { CourseService } from '../modules/course/course.service';
import { EnrolmentService } from '../modules/enrolment/enrolment.service';
import { IdentityService } from '../modules/identity/identity.service';
import { InstitutionService } from '../modules/institution/institution.service';
import { StudentService } from '../modules/student/student.service';
import {
  DeliveryMode,
  InstitutionType,
  PERMISSIONS,
  PortalScope,
  StudentIdentifierType,
} from '@nclms/types';

const integrationEnabled =
  process.env.NCLMS_DB_INTEGRATION === '1' && Boolean(process.env.DATABASE_URL);
const databaseDescribe = integrationEnabled ? describe : describe.skip;

databaseDescribe('PostgreSQL integration: Phase 3–6 workflows', () => {
  let prisma: PrismaService;
  let audit: AuditService;
  let institutions: InstitutionService;
  let identity: IdentityService;
  let students: StudentService;
  let academics: AcademicService;
  let courses: CourseService;
  let enrolments: EnrolmentService;

  beforeAll(async () => {
    prisma = new PrismaService();
    await prisma.$connect();
    audit = new AuditService(prisma);
    institutions = new InstitutionService(prisma, audit);
    identity = new IdentityService(prisma, audit);
    students = new StudentService(prisma, audit);
    academics = new AcademicService(prisma, audit);
    courses = new CourseService(prisma, audit);
    enrolments = new EnrolmentService(prisma, audit);
  });

  afterAll(async () => {
    await prisma?.$disconnect();
  });

  it(
    'persists tenant, identity, registry, academic, course approval, basket, waitlist, and batch workflows',
    async () => {
      const suffix = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
      const university = await institutions.createInstitution(
        { userId: `synthetic-platform-${suffix}` } as never,
        {
          code: `UNI_${suffix}`,
          slug: `uni-${suffix}`,
          name: `Synthetic University ${suffix}`,
          type: InstitutionType.UNIVERSITY,
        },
      );
      const collegeA = await institutions.createInstitution(
        { userId: `synthetic-platform-${suffix}` } as never,
        {
          code: `COLA_${suffix}`,
          slug: `college-a-${suffix}`,
          name: `Synthetic College A ${suffix}`,
          type: InstitutionType.AFFILIATED_COLLEGE,
        },
      );
      const collegeB = await institutions.createInstitution(
        { userId: `synthetic-platform-${suffix}` } as never,
        {
          code: `COLB_${suffix}`,
          slug: `college-b-${suffix}`,
          name: `Synthetic College B ${suffix}`,
          type: InstitutionType.AFFILIATED_COLLEGE,
        },
      );

      await prisma.institutionRelationship.create({
        data: {
          parentInstitutionId: university.id,
          childInstitutionId: collegeA.id,
          relationshipType: 'AFFILIATION',
          effectiveFrom: new Date(Date.now() - 60_000),
        },
      });

      const createUser = async (tag: string, institutionId: string, scope: PortalScope) => {
        const user = await prisma.user.create({
          data: {
            authProviderId: `synthetic-${tag}-${suffix}`,
            email: `${tag}-${suffix}@example.invalid`,
            fullName: `Synthetic ${tag} ${suffix}`,
            status: 'ACTIVE',
          },
        });
        const permissions = [
          PERMISSIONS.INSTITUTION_READ,
          PERMISSIONS.STUDENT_READ,
          PERMISSIONS.STUDENT_WRITE,
          PERMISSIONS.COURSE_READ,
          PERMISSIONS.COURSE_WRITE,
          PERMISSIONS.COURSE_APPROVE,
        ];
        const role = await prisma.role.create({
          data: {
            institutionId,
            code: scope === PortalScope.UNIVERSITY ? 'UNIVERSITY_ADMIN' : 'COLLEGE_ADMIN',
            name: `Synthetic ${scope} Administrator`,
            portalScope: scope,
            isSystem: true,
            permissions,
          },
        });
        await prisma.userMembership.create({
          data: { userId: user.id, institutionId, roleId: role.id },
        });
        return identity.resolvePrincipal(user.authProviderId);
      };

      const [principalA, principalB, universityPrincipal] = await Promise.all([
        createUser('college-a-admin', collegeA.id, PortalScope.COLLEGE),
        createUser('college-b-admin', collegeB.id, PortalScope.COLLEGE),
        createUser('university-admin', university.id, PortalScope.UNIVERSITY),
      ]);
      const tenantA = await identity.authorizeTenantAccess(principalA, collegeA.slug, [
        PERMISSIONS.STUDENT_WRITE,
      ]);
      const tenantB = await identity.authorizeTenantAccess(principalB, collegeB.slug, [
        PERMISSIONS.STUDENT_WRITE,
      ]);
      const governedTenant = await identity.authorizeTenantAccess(
        universityPrincipal,
        collegeA.slug,
        [PERMISSIONS.INSTITUTION_READ],
      );
      expect(governedTenant.institutionId).toBe(collegeA.id);
      await expect(
        identity.authorizeTenantAccess(principalA, collegeB.slug, [PERMISSIONS.INSTITUTION_READ]),
      ).rejects.toBeInstanceOf(ForbiddenException);

      await expect(
        prisma.institution.create({
          data: {
            code: `DUP_${suffix}`,
            slug: university.slug,
            name: `Synthetic duplicate ${suffix}`,
            type: InstitutionType.UNIVERSITY,
          },
        }),
      ).rejects.toMatchObject({ code: 'P2002' });

      const register = (tenant: typeof tenantA, principal: typeof principalA, tag: string) =>
        students.registerStudent(principal, tenant, {
          fullName: `Synthetic Student ${tag} ${suffix}`,
          email: `${tag}-${suffix}@example.invalid`,
          admissionYear: 2026,
          academicYear: '2026-27',
          yearOfStudy: 1,
          semester: 1,
          identifiers: [{
            type: StudentIdentifierType.UNIVERSITY_PRN,
            value: `SYN-${tag}-${suffix}`,
          }],
        });
      const studentA = await register(tenantA, principalA, 'a');
      const studentAList = await students.listInstitutionStudents(tenantA, { page: 1, pageSize: 20 });
      expect(
        (studentAList.items as Array<{ studentId: string }>).some(
          (item) => item.studentId === studentA.student.id,
        ),
      ).toBe(true);
      await expect(register(tenantA, principalA, 'a')).rejects.toBeInstanceOf(ConflictException);
      await expect(
        students.verifyEnrolmentProfile(principalA, tenantB, studentA.enrolment.id, {
          decision: 'VERIFIED',
        }),
      ).rejects.toBeInstanceOf(ForbiddenException);
      const studentB = await register(tenantB, principalB, 'b');
      const studentBList = await students.listInstitutionStudents(tenantB, { page: 1, pageSize: 20 });
      const collegeBStudentIds = (studentBList.items as Array<{ studentId: string }>).map(
        (item) => item.studentId,
      );
      expect(collegeBStudentIds).toContain(studentB.student.id);
      expect(collegeBStudentIds).not.toContain(studentA.student.id);
      const capacityStudent = await register(tenantA, principalA, 'capacity');

      const academicYear = await academics.createAcademicYear(principalA, tenantA, {
        code: '2026-27',
        startDate: new Date('2026-07-01T00:00:00.000Z'),
        endDate: new Date('2027-06-30T00:00:00.000Z'),
        isCurrent: true,
      });
      const programme = await academics.createProgramme(principalA, tenantA, {
        code: `BSC_${suffix}`,
        name: `Synthetic Science ${suffix}`,
        discipline: 'Synthetic verification',
        durationYears: 3,
        totalSemesters: 6,
      });
      const category = await courses.createCategory(principalA, tenantA, {
        code: `CORE_${suffix}`,
        name: `Synthetic Core ${suffix}`,
        isCreditBearing: true,
        isActivityOnly: false,
      });
      const curriculum = await academics.createCurriculumVersion(principalA, tenantA, {
        programmeId: programme.id,
        versionCode: 'TEST-1',
        effectiveFrom: new Date('2026-07-01T00:00:00.000Z'),
        totalRequiredCredits: 20,
        semesterMaxCredits: 10,
        categoryRequirements: [{ categoryId: category.id, minCredits: 0, maxCredits: 10 }],
      });

      for (const enrolment of [studentA.enrolment, studentB.enrolment, capacityStudent.enrolment]) {
        await prisma.studentEnrolment.update({
          where: { id: enrolment.id },
          data: { curriculumVersionId: curriculum.id },
        });
      }
      await students.verifyEnrolmentProfile(principalA, tenantA, studentA.enrolment.id, {
        decision: 'VERIFIED',
      });
      await students.verifyEnrolmentProfile(principalB, tenantB, studentB.enrolment.id, {
        decision: 'VERIFIED',
      });
      await students.verifyEnrolmentProfile(principalA, tenantA, capacityStudent.enrolment.id, {
        decision: 'VERIFIED',
      });

      const createOffering = async (
        code: string,
        credits: number,
        slot: string,
        capacity = 20,
        requiresApproval = false,
      ) => {
        const proposed = await courses.proposeCourseVersion(principalA, tenantA, {
          categoryId: category.id,
          code: `${code}_${suffix}`,
          title: `Synthetic ${code} ${suffix}`,
          proposedCredits: credits,
          theoryHours: credits,
          practicalHours: 0,
          experientialHours: 0,
          deliveryMode: DeliveryMode.IN_PERSON,
          learningOutcomes: [{ code: 'LO1', description: `Verified synthetic ${code} outcome` }],
        });
        expect(proposed.version.approvalStatus).toBe('PENDING');
        const approved = await courses.reviewCourseVersion(
          principalA,
          tenantA,
          proposed.version.id,
          { decision: 'APPROVED', approvedCredits: credits },
        );
        expect(approved.approvalStatus).toBe('APPROVED');
        const offering = await courses.createCourseOffering(principalA, tenantA, {
          courseVersionId: approved.id,
          academicYearId: academicYear.id,
          semester: 1,
          capacity,
          requiresApproval,
          scheduleSlot: slot,
          isPublished: true,
        });
        return { approved, offering };
      };

      const courseA = await createOffering('COURSEA', 6, 'MON-10:00');
      const courseB = await createOffering('COURSEB', 6, 'TUE-10:00');
      const courseC = await createOffering('COURSEC', 2, 'MON-10:00');
      const courseD = await createOffering('COURSED', 2, 'FRI-10:00', 1);
      const courseE = await createOffering('COURSEE', 1, 'SAT-10:00', 20, true);

      const basket = await enrolments.getCourseBasket(tenantA, studentA.enrolment.id);
      const testOfferings = [courseA, courseB, courseC, courseD, courseE].map(
        (item) => item.offering.id,
      );
      const testBasket = basket.filter((item) => testOfferings.includes(item.offeringId));
      expect(testBasket).toHaveLength(5);
      expect(testBasket.every((item) => item.eligible)).toBe(true);

      const selectedA = await enrolments.selectCourse(principalA, tenantA, {
        studentEnrolmentId: studentA.enrolment.id,
        courseOfferingId: courseA.offering.id,
      });
      expect(selectedA.status).toBe('ENROLLED');
      const approvalRequired = await enrolments.selectCourse(principalA, tenantA, {
        studentEnrolmentId: studentA.enrolment.id,
        courseOfferingId: courseE.offering.id,
      });
      expect(approvalRequired.status).toBe('PENDING_APPROVAL');
      await expect(
        enrolments.selectCourse(principalA, tenantA, {
          studentEnrolmentId: studentA.enrolment.id,
          courseOfferingId: courseB.offering.id,
        }),
      ).rejects.toBeInstanceOf(BadRequestException);
      await expect(
        enrolments.selectCourse(principalA, tenantA, {
          studentEnrolmentId: studentA.enrolment.id,
          courseOfferingId: courseC.offering.id,
        }),
      ).rejects.toBeInstanceOf(BadRequestException);

      const batch = await enrolments.createBatch(principalA, tenantA, {
        courseOfferingId: courseA.offering.id,
        code: `BATCH_${suffix}`,
        capacity: 1,
        scheduleSlot: 'MON-10:00',
      });
      const allocated = await enrolments.allocateBatch(principalA, tenantA, {
        courseEnrolmentId: selectedA.id,
        batchId: batch.id,
        reason: 'Synthetic PostgreSQL integration allocation',
      });
      expect(allocated.batchId).toBe(batch.id);
      await expect(
        enrolments.allocateBatch(principalA, tenantB, {
          courseEnrolmentId: selectedA.id,
          batchId: batch.id,
          reason: 'Cross-tenant isolation check',
        }),
      ).rejects.toBeInstanceOf(ForbiddenException);

      const filled = await enrolments.selectCourse(principalA, tenantA, {
        studentEnrolmentId: capacityStudent.enrolment.id,
        courseOfferingId: courseD.offering.id,
      });
      expect(filled.status).toBe('ENROLLED');
      const waitlisted = await enrolments.selectCourse(principalA, tenantA, {
        studentEnrolmentId: studentA.enrolment.id,
        courseOfferingId: courseD.offering.id,
      });
      expect(waitlisted.status).toBe('WAITLISTED');

      const persistedVersion = await prisma.courseVersion.findUniqueOrThrow({
        where: { id: courseA.approved.id },
      });
      const persistedIdentifier = await prisma.studentIdentifier.findFirstOrThrow({
        where: { studentId: studentA.student.id },
      });
      expect(persistedVersion.approvedCredits).toBe(6);
      expect(persistedIdentifier.issuingInstitutionId).toBe(collegeA.id);
      expect(await prisma.auditLog.count({ where: { institutionId: collegeA.id } })).toBeGreaterThan(0);
    },
    120_000,
  );
});
