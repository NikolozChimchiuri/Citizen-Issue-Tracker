package com.example.backend;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/issues")
@CrossOrigin(origins = "*")
public class IssueController {

    private final IssueRepository issueRepository;

    public IssueController(IssueRepository issueRepository) {
        this.issueRepository = issueRepository;
    }

    @GetMapping
    public List<Issue> getAllIssues(@RequestParam(required = false) String district) {
        if (district != null && !district.isBlank()) {
            return issueRepository.findByDistrict(district);
        }
        return issueRepository.findAll();
    }

    @PostMapping
    public Issue createIssue(@RequestBody Issue issue) {
        return issueRepository.save(issue);
    }

    @PostMapping("/{id}/upvote")
    public ResponseEntity<Issue> upvoteIssue(@PathVariable Long id) {
        return issueRepository.findById(id)
                .map(issue -> {
                    issue.setUpvotes(issue.getUpvotes() + 1);
                    return ResponseEntity.ok(issueRepository.save(issue));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Issue> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String status = body.get("status");
        return issueRepository.findById(id)
                .map(issue -> {
                    if (status != null) {
                        issue.setStatus(status);
                    }
                    return ResponseEntity.ok(issueRepository.save(issue));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIssue(@PathVariable Long id) {
        if (!issueRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        issueRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}