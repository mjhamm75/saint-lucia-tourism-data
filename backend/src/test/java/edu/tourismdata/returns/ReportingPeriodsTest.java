package edu.tourismdata.returns;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.time.YearMonth;
import org.junit.jupiter.api.Test;

class ReportingPeriodsTest {

    private static final YearMonth OCTOBER = YearMonth.of(2026, 10);

    @Test
    void returnIsDueOnThe15thOfTheFollowingMonth() {
        assertThat(ReportingPeriods.dueDate(OCTOBER)).isEqualTo(LocalDate.of(2026, 11, 15));
        assertThat(ReportingPeriods.dueDate(YearMonth.of(2026, 12))).isEqualTo(LocalDate.of(2027, 1, 15));
    }

    @Test
    void aMonthCanOnlyBeFiledOnceItHasEnded() {
        assertThat(ReportingPeriods.isOpenForFiling(OCTOBER, LocalDate.of(2026, 10, 31))).isFalse();
        assertThat(ReportingPeriods.isOpenForFiling(OCTOBER, LocalDate.of(2026, 11, 1))).isTrue();
    }

    @Test
    void notOverdueOnTheDueDateItself() {
        assertThat(ReportingPeriods.isOverdue(OCTOBER, null, LocalDate.of(2026, 11, 15))).isFalse();
    }

    @Test
    void overdueAfterTheDueDateIfNeverStartedOrStillADraft() {
        LocalDate dayAfter = LocalDate.of(2026, 11, 16);
        assertThat(ReportingPeriods.isOverdue(OCTOBER, null, dayAfter)).isTrue();
        assertThat(ReportingPeriods.isOverdue(OCTOBER, ReturnStatus.DRAFT, dayAfter)).isTrue();
    }

    @Test
    void notOverdueOnceSubmitted() {
        LocalDate dayAfter = LocalDate.of(2026, 11, 16);
        assertThat(ReportingPeriods.isOverdue(OCTOBER, ReturnStatus.SUBMITTED, dayAfter)).isFalse();
        assertThat(ReportingPeriods.isOverdue(OCTOBER, ReturnStatus.ACCEPTED, dayAfter)).isFalse();
        assertThat(ReportingPeriods.isOverdue(OCTOBER, ReturnStatus.RETURNED, dayAfter)).isFalse();
    }
}
