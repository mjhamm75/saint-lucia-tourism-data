package edu.tourismdata.common;

import edu.tourismdata.returns.InvalidStatusException;
import edu.tourismdata.returns.ValidationFailedException;
import java.time.format.DateTimeParseException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/** Turns exceptions from the services into HTTP status codes with a readable message. */
@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(NotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiError notFound(NotFoundException e) {
        return ApiError.of(e.getMessage());
    }

    @ExceptionHandler(InvalidStatusException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public ApiError invalidStatus(InvalidStatusException e) {
        return ApiError.of(e.getMessage());
    }

    @ExceptionHandler(ValidationFailedException.class)
    @ResponseStatus(HttpStatus.UNPROCESSABLE_CONTENT)
    public ApiError validationFailed(ValidationFailedException e) {
        return new ApiError("Please fix the highlighted figures before submitting.", e.getViolations());
    }

    @ExceptionHandler({IllegalArgumentException.class, DateTimeParseException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiError badRequest(RuntimeException e) {
        return ApiError.of(e.getMessage());
    }
}
