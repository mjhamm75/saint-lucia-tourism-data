package edu.tourismdata.returns;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import edu.tourismdata.establishment.Category;
import edu.tourismdata.establishment.District;
import edu.tourismdata.establishment.Establishment;
import java.time.Instant;
import java.time.YearMonth;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/** The status rules of a Return, tested without a database. */
class ReturnLifecycleTest {

    private static final Instant NOW = Instant.parse("2026-12-05T14:00:00Z");

    private Return aReturn;

    @BeforeEach
    void setUp() {
        Establishment hotel = new Establishment("Test Hotel", Category.HOTEL, District.CASTRIES, 20);
        aReturn = new Return(hotel, YearMonth.of(2026, 11));
        aReturn.updateFigures(TestFigures.valid());
    }

    @Test
    void startsAsADraftWithRoomsPrefilled() {
        Establishment hotel = new Establishment("Test Hotel", Category.HOTEL, District.CASTRIES, 42);

        Return fresh = new Return(hotel, YearMonth.of(2026, 11));

        assertThat(fresh.getStatus()).isEqualTo(ReturnStatus.DRAFT);
        assertThat(fresh.figures().roomsAvailable()).isEqualTo(42);
    }

    @Test
    void happyPathDraftToSubmittedToAccepted() {
        aReturn.submit("hotel-user", NOW, List.of("a flag"));
        assertThat(aReturn.getStatus()).isEqualTo(ReturnStatus.SUBMITTED);
        assertThat(aReturn.getFlags()).containsExactly("a flag");
        assertThat(aReturn.getSubmittedAt()).isEqualTo(NOW);

        aReturn.accept("analyst", NOW);

        assertThat(aReturn.getStatus()).isEqualTo(ReturnStatus.ACCEPTED);
        assertThat(aReturn.getHistory()).extracting(StatusChange::getToStatus)
                .containsExactly(ReturnStatus.SUBMITTED, ReturnStatus.ACCEPTED);
    }

    @Test
    void sentBackReturnCanBeCorrectedAndResubmitted() {
        aReturn.submit("hotel-user", NOW, List.of());
        aReturn.sendBack("analyst", NOW, "Revenue looks like it is in US dollars");

        assertThat(aReturn.getStatus()).isEqualTo(ReturnStatus.RETURNED);
        assertThat(aReturn.getHistory().getLast().getReason()).isEqualTo("Revenue looks like it is in US dollars");

        aReturn.updateFigures(TestFigures.withRoomNightsAndRevenue(300, "405000"));
        aReturn.submit("hotel-user", NOW, List.of());

        assertThat(aReturn.getStatus()).isEqualTo(ReturnStatus.SUBMITTED);
    }

    @Test
    void submittedReturnCannotBeEditedByTheBusiness() {
        aReturn.submit("hotel-user", NOW, List.of());

        assertThatThrownBy(() -> aReturn.updateFigures(TestFigures.valid()))
                .isInstanceOf(InvalidStatusException.class);
    }

    @Test
    void acceptedReturnCannotBeEditedOrResubmitted() {
        aReturn.submit("hotel-user", NOW, List.of());
        aReturn.accept("analyst", NOW);

        assertThatThrownBy(() -> aReturn.updateFigures(TestFigures.valid())).isInstanceOf(InvalidStatusException.class);
        assertThatThrownBy(() -> aReturn.submit("hotel-user", NOW, List.of())).isInstanceOf(InvalidStatusException.class);
    }

    @Test
    void onlyAnAcceptedReturnCanBeReopened() {
        assertThatThrownBy(() -> aReturn.reopen("analyst", NOW, "typo")).isInstanceOf(InvalidStatusException.class);

        aReturn.submit("hotel-user", NOW, List.of());
        aReturn.accept("analyst", NOW);
        aReturn.reopen("analyst", NOW, "Hotel reported a typo in January");

        assertThat(aReturn.getStatus()).isEqualTo(ReturnStatus.RETURNED);
    }

    @Test
    void draftCannotBeAcceptedOrSentBack() {
        assertThatThrownBy(() -> aReturn.accept("analyst", NOW)).isInstanceOf(InvalidStatusException.class);
        assertThatThrownBy(() -> aReturn.sendBack("analyst", NOW, "why")).isInstanceOf(InvalidStatusException.class);
    }

    @Test
    void sendingBackOrReopeningNeedsAReason() {
        aReturn.submit("hotel-user", NOW, List.of());

        assertThatThrownBy(() -> aReturn.sendBack("analyst", NOW, "  ")).isInstanceOf(IllegalArgumentException.class);
        assertThat(aReturn.getStatus()).isEqualTo(ReturnStatus.SUBMITTED);
    }

    @Test
    void resubmittingReplacesOldFlags() {
        aReturn.submit("hotel-user", NOW, List.of("old flag"));
        aReturn.sendBack("analyst", NOW, "check it");

        aReturn.submit("hotel-user", NOW, List.of());

        assertThat(aReturn.isFlagged()).isFalse();
    }
}
