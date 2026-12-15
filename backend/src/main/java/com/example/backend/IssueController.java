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

    @PostMapping("/seed")
    public List<Issue> seedIssues() {
        if (issueRepository.count() > 0) {
            return issueRepository.findAllByOrderByCreatedAtDesc();
        }

        Issue i1 = new Issue();
        i1.setTitle("დაზიანებული ასფალტის საფარი პეტრიწის ქუჩაზე");
        i1.setDescription("გზის სავალ ნაწილზე გაჩენილია ღრმა ორმოები, რაც აფერხებს მოძრაობას.");
        i1.setDistrict("დიდი დიღომი");
        i1.setCategory("საგზაო ინფრასტრუქტურა");
        i1.setPriority("CRITICAL");
        i1.setStatus("OPEN");
        i1.setUpvotes(14);

        Issue i2 = new Issue();
        i2.setTitle("გარე განათების ბოძები არ მუშაობს");
        i2.setDescription("სკვერის მიმდებარედ საღამოს საათებში სრული სიბნელეა.");
        i2.setDistrict("საბურთალო");
        i2.setCategory("გარე განათება");
        i2.setPriority("MEDIUM");
        i2.setStatus("IN_PROGRESS");
        i2.setUpvotes(8);

        Issue i3 = new Issue();
        i3.setTitle("სანიაღვრე ჭა გაჭედილია");
        i3.setDescription("წვიმის დროს წყალი გუბდება ტროტუარზე.");
        i3.setDistrict("ვაკე");
        i3.setCategory("წყალმომარაგება / სანიაღვრე");
        i3.setPriority("LOW");
        i3.setStatus("RESOLVED");
        i3.setUpvotes(5);

        issueRepository.saveAll(List.of(i1, i2, i3));
        return issueRepository.findAllByOrderByCreatedAtDesc();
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