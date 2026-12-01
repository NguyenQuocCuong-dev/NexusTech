package NexusTech.Controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class Test {
    @GetMapping("/home")
    public ResponseEntity<String> home() {
        return ResponseEntity.ok("This is home.");
    }
}