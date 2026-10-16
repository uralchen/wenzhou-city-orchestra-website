-- AlterTable
ALTER TABLE "Student" ADD COLUMN "exemptedLevels" TEXT;
ALTER TABLE "Student" ADD COLUMN "minor" TEXT;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Course" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "subcategory" TEXT,
    "level" INTEGER NOT NULL,
    "required" BOOLEAN NOT NULL,
    "autoEnroll" BOOLEAN NOT NULL DEFAULT false,
    "maxStudents" INTEGER,
    "currentStudents" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "teacherId" INTEGER,
    CONSTRAINT "Course_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "Teacher" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Course" ("category", "createdAt", "id", "level", "name", "required", "teacherId") SELECT "category", "createdAt", "id", "level", "name", "required", "teacherId" FROM "Course";
DROP TABLE "Course";
ALTER TABLE "new_Course" RENAME TO "Course";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
