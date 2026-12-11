package edu.tourismdata.returns;

import edu.tourismdata.establishment.Establishment;
import java.time.YearMonth;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReturnRepository extends JpaRepository<Return, Long> {

    Optional<Return> findByEstablishmentAndPeriod(Establishment establishment, YearMonth period);

    List<Return> findByEstablishment(Establishment establishment);

    List<Return> findByPeriod(YearMonth period);

    List<Return> findByStatus(ReturnStatus status);

    List<Return> findByStatusAndPeriodBetween(ReturnStatus status, YearMonth from, YearMonth to);

    /** The most recent Accepted Return before a given month, used to spot unusual jumps. */
    Optional<Return> findFirstByEstablishmentAndStatusAndPeriodLessThanOrderByPeriodDesc(
            Establishment establishment, ReturnStatus status, YearMonth before);
}
