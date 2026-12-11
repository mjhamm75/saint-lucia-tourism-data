package edu.tourismdata.returns;

import java.time.LocalDate;
import java.time.YearMonth;

/** Rules about Reporting Periods (calendar months) and when their Returns are due. */
public final class ReportingPeriods {

    /** Returns are due on this day of the month after the Reporting Period. */
    public static final int DUE_DAY_OF_MONTH = 15;

    private ReportingPeriods() {
    }

    /** The Due Date for a Reporting Period: the 15th of the following month. */
    public static LocalDate dueDate(YearMonth period) {
        return period.plusMonths(1).atDay(DUE_DAY_OF_MONTH);
    }

    /** A Return can only be filed once its month has ended. */
    public static boolean isOpenForFiling(YearMonth period, LocalDate today) {
        return period.isBefore(YearMonth.from(today));
    }

    /**
     * A Return is overdue when its Due Date has passed and it has not been submitted yet.
     *
     * @param status the Return's status, or {@code null} if the business never started one
     */
    public static boolean isOverdue(YearMonth period, ReturnStatus status, LocalDate today) {
        boolean notYetSubmitted = status == null || status == ReturnStatus.DRAFT;
        return notYetSubmitted && today.isAfter(dueDate(period));
    }

    /** The most recent month whose Returns can be filed (last month). */
    public static YearMonth latestClosedPeriod(LocalDate today) {
        return YearMonth.from(today).minusMonths(1);
    }
}
