package edu.tourismdata.returns;

import java.util.List;

/** Thrown when a Return breaks one or more hard rules and so cannot be submitted. */
public class ValidationFailedException extends RuntimeException {

    private final List<RuleViolation> violations;

    public ValidationFailedException(List<RuleViolation> violations) {
        super("The return breaks " + violations.size() + " rule(s).");
        this.violations = List.copyOf(violations);
    }

    public List<RuleViolation> getViolations() {
        return violations;
    }
}
