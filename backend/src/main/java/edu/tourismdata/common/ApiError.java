package edu.tourismdata.common;

import edu.tourismdata.returns.RuleViolation;
import java.util.List;

/** The JSON body sent back when a request fails. */
public record ApiError(String message, List<RuleViolation> violations) {

    public static ApiError of(String message) {
        return new ApiError(message, List.of());
    }
}
