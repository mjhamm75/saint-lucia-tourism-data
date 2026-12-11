package edu.tourismdata.returns;

/** Thrown when an action is not allowed in the Return's current status, e.g. accepting a Draft. */
public class InvalidStatusException extends RuntimeException {

    public InvalidStatusException(String message) {
        super(message);
    }
}
