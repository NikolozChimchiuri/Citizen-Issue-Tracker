package com.example.backend;

import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/issues")
@CrossOrigin(origins = {"http://localhost:3000", "https://citizen-issue-tracker-seven.vercel.app"})
public class IssueController {

    private final IssueRepository issueRepository;
    private final CommentRepository commentRepository;

    public IssueController(IssueRepository issueRepository, CommentRepository commentRepository) {
        this.issueRepository = issueRepository;
        this.commentRepository = commentRepository;
    }

    @GetMapping
    public List<Issue> getAllIssues(@RequestParam(required = false) String district) {
        if (district != null && !district.isEmpty()) {
            return issueRepository.findByDistrictOrderByCreatedAtDesc(district);
        }
        return issueRepository.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping
    public Issue createIssue(@RequestBody Issue issue) {
        return issueRepository.save(issue);
    }

    @PatchMapping("/{id}/status")
    public Issue updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Issue not found"));
        issue.setStatus(body.get("status"));
        return issueRepository.save(issue);
    }

    @PostMapping("/{id}/upvote")
    public Issue upvoteIssue(@PathVariable Long id) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Issue not found"));
        issue.setUpvotes((issue.getUpvotes() == null ? 0 : issue.getUpvotes()) + 1);
        return issueRepository.save(issue);
    }

    @PostMapping("/{id}/comments")
    public Issue addComment(@PathVariable Long id, @RequestBody Comment comment) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Issue not found"));
        comment.setIssue(issue);
        commentRepository.save(comment);
        return issueRepository.findById(id).orElseThrow();
    }

    @DeleteMapping("/{id}")
    public void deleteIssue(@PathVariable Long id) {
        issueRepository.deleteById(id);
    }
}