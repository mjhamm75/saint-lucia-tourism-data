package edu.tourismdata.common;

import java.time.Clock;
import java.time.ZoneId;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * The platform's clock. Due dates are judged in Saint Lucia time. Code asks this bean for
 * "now" instead of calling LocalDate.now() directly, so tests can pretend it is any date.
 */
@Configuration
public class TimeConfig {

    public static final ZoneId SAINT_LUCIA = ZoneId.of("America/St_Lucia");

    @Bean
    public Clock clock() {
        return Clock.system(SAINT_LUCIA);
    }
}
