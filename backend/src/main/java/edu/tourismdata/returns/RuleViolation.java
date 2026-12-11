package edu.tourismdata.returns;

/**
 * A hard rule a Return breaks. The Return cannot be submitted until it is fixed.
 *
 * @param field   the figure the problem is about, so the form can show the message next to it
 * @param message a sentence the Business User can act on
 */
public record RuleViolation(String field, String message) {
}
