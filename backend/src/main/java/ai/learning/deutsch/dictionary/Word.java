package ai.learning.deutsch.dictionary;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Entity
@Table(name = "words", indexes = {
    @Index(name = "idx_words_lemma", columnList = "lemma"),
    @Index(name = "idx_words_level", columnList = "level"),
    @Index(name = "idx_words_pos", columnList = "pos")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Word {

    @Id
    @GeneratedValue
    private UUID id;

    /** Headword / dictionary form, e.g. "Haus", "gehen", "schön". */
    @Column(nullable = false, length = 80)
    private String lemma;

    /** der/die/das for nouns; null otherwise. */
    @Column(length = 4)
    private String article;

    /** NOUN, VERB, ADJ, ADV, NUM, PRON, PREP, CONJ, INTJ, PHRASE */
    @Column(nullable = false, length = 16)
    private String pos;

    /** A1, A2, B1, B2, C1, C2 */
    @Column(nullable = false, length = 4)
    private String level;

    /** Russian translation (comma-separated for synonyms). */
    @Column(nullable = false, length = 200)
    private String translation;

    /** Plural for nouns (e.g. "Häuser"); empty if none/uncountable. */
    @Column(length = 80)
    private String plural;

    /** Verb principal parts: "geht, ging, ist gegangen" etc. */
    @Column(length = 200)
    private String forms;

    /** Frequency rank (lower = more common). 0 = unknown. */
    @Column(nullable = false)
    private int frequency;

    @Column(nullable = false, length = 300)
    private String example;

    @Column(length = 300)
    private String exampleRu;

    /** Optional broad topic: family, food, work, travel… */
    @Column(length = 32)
    private String topic;
}
