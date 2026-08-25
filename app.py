from flask import Flask, render_template, request, jsonify
import requests
from langdetect import detect, LangDetectException
from PyPDF2 import PdfReader
from docx import Document


app = Flask(__name__)


# ========================================
# DOCUMENT SETTINGS
# ========================================

# Maximum total document text
MAX_DOCUMENT_CHARACTERS = 50000

# Characters sent to MyMemory per request
CHUNK_SIZE = 450


# ========================================
# LANGUAGE NAMES
# ========================================

LANGUAGE_NAMES = {

    "en": "English",
    "hi": "Hindi",
    "fr": "French",
    "es": "Spanish",
    "de": "German",
    "it": "Italian",
    "pt": "Portuguese",
    "ru": "Russian",
    "ja": "Japanese",
    "ko": "Korean",
    "zh-cn": "Chinese",
    "zh-tw": "Chinese",
    "ar": "Arabic",
    "nl": "Dutch",
    "tr": "Turkish",
    "pl": "Polish",
    "sv": "Swedish",
    "da": "Danish",
    "no": "Norwegian",
    "fi": "Finnish",
    "id": "Indonesian",
    "vi": "Vietnamese",
    "uk": "Ukrainian",
    "ro": "Romanian",
    "cs": "Czech",
    "el": "Greek",
    "he": "Hebrew"
}


# ========================================
# HOME
# ========================================

@app.route("/")
def home():

    return render_template("index.html")


# ========================================
# CLEAN TRANSLATION
# ========================================

def clean_translation(text):

    unwanted_phrases = [

        "हिंदी अर्थ",
        "हिंदी में अर्थ",
        "अर्थ:",
        "Translation:",
        "Hindi meaning:"

    ]

    for phrase in unwanted_phrases:

        text = text.replace(
            phrase,
            ""
        ).strip()

    return text


# ========================================
# TRANSLATE TEXT USING MYMEMORY
# ========================================

def translate_text(text, source, target):

    if not text.strip():

        return ""


    url = (
        "https://api.mymemory.translated.net/get"
    )


    params = {

        "q": text,

        "langpair":
        f"{source}|{target}"

    }


    response = requests.get(

        url,

        params=params,

        timeout=30

    )


    response.raise_for_status()


    result = response.json()


    translation = (

        result
        .get(
            "responseData",
            {}
        )
        .get(
            "translatedText",
            ""
        )

    )


    translation = clean_translation(
        translation.strip()
    )


    if not translation:

        raise ValueError(
            "Translation could not be generated."
        )


    return translation


# ========================================
# SPLIT DOCUMENT INTO CHUNKS
# ========================================

def split_text_into_chunks(
    text,
    chunk_size=CHUNK_SIZE
):

    chunks = []


    # First split by paragraphs/lines
    paragraphs = text.splitlines()


    current_chunk = ""


    for paragraph in paragraphs:

        paragraph = paragraph.strip()


        if not paragraph:

            if current_chunk:

                current_chunk += "\n"

            continue


        # If adding paragraph keeps
        # the chunk within the limit
        if len(
            current_chunk
        ) + len(paragraph) + 1 <= chunk_size:

            if current_chunk:

                current_chunk += "\n"


            current_chunk += paragraph


        else:

            if current_chunk:

                chunks.append(
                    current_chunk
                )


            # Very long paragraph
            # needs further splitting
            if len(paragraph) > chunk_size:

                start = 0


                while (
                    start <
                    len(paragraph)
                ):

                    end = (
                        start +
                        chunk_size
                    )


                    chunks.append(
                        paragraph[
                            start:end
                        ]
                    )


                    start = end


                current_chunk = ""

            else:

                current_chunk = paragraph


    # Add remaining text
    if current_chunk:

        chunks.append(
            current_chunk
        )


    return chunks


# ========================================
# TEXT TRANSLATION
# ========================================

@app.route(
    "/translate",
    methods=["POST"]
)
def translate():

    try:

        data = request.get_json()


        if not data:

            return jsonify({

                "error":
                "Invalid request."

            }), 400


        text = data.get(
            "text",
            ""
        ).strip()


        source = data.get(
            "source",
            "auto"
        )


        target = data.get(
            "target",
            "en"
        )


        # ====================================
        # EMPTY TEXT
        # ====================================

        if not text:

            return jsonify({

                "error":
                "Please enter some text."

            }), 400


        # ====================================
        # LANGUAGE DETECTION
        # ====================================

        if source == "auto":

            try:

                detected_code = detect(
                    text
                )


                print(
                    "Detected language:",
                    detected_code
                )


                source = detected_code


            except LangDetectException:

                return jsonify({

                    "error":
                    "Could not detect the language."

                }), 400

        else:

            detected_code = source


        detected_language = (
            LANGUAGE_NAMES.get(
                detected_code,
                detected_code.upper()
            )
        )


        # ====================================
        # TRANSLATION
        # ====================================

        translation = translate_text(

            text,
            source,
            target

        )


        # ====================================
        # RESPONSE
        # ====================================

        return jsonify({

            "translation":
            translation,

            "detected_language":
            detected_language,

            "detected_code":
            detected_code

        })


    except requests.exceptions.Timeout:

        return jsonify({

            "error":
            "Translation service timed out."

        }), 504


    except requests.exceptions.RequestException as e:

        print(
            "API Error:",
            e
        )


        return jsonify({

            "error":
            "Unable to connect to translation service."

        }), 503


    except Exception as e:

        print(
            "Error:",
            e
        )


        return jsonify({

            "error":
            "Something went wrong."

        }), 500


# ========================================
# EXTRACT TEXT FROM DOCUMENT
# ========================================

def extract_text_from_file(file):

    filename = (
        file.filename.lower()
    )


    # ====================================
    # TXT
    # ====================================

    if filename.endswith(
        ".txt"
    ):

        try:

            text = file.read().decode(
                "utf-8"
            )

        except UnicodeDecodeError:

            file.seek(0)


            text = file.read().decode(
                "latin-1"
            )


        return text.strip()


    # ====================================
    # PDF
    # ====================================

    elif filename.endswith(
        ".pdf"
    ):

        pdf = PdfReader(file)


        text_parts = []


        for page in pdf.pages:

            page_text = (
                page.extract_text()
            )


            if page_text:

                text_parts.append(
                    page_text
                )


        return "\n".join(
            text_parts
        ).strip()


    # ====================================
    # DOCX
    # ====================================

    elif filename.endswith(
        ".docx"
    ):

        document = Document(file)


        text_parts = []


        for paragraph in document.paragraphs:

            paragraph_text = (
                paragraph.text.strip()
            )


            if paragraph_text:

                text_parts.append(
                    paragraph_text
                )


        return "\n".join(
            text_parts
        ).strip()


    # ====================================
    # UNSUPPORTED
    # ====================================

    else:

        raise ValueError(
            "Unsupported file format."
        )


# ========================================
# DOCUMENT TRANSLATION
# ========================================

@app.route(
    "/translate-document",
    methods=["POST"]
)
def translate_document():

    try:

        # ====================================
        # CHECK FILE
        # ====================================

        if "file" not in request.files:

            return jsonify({

                "error":
                "Please upload a document."

            }), 400


        file = request.files[
            "file"
        ]


        if file.filename == "":

            return jsonify({

                "error":
                "Please select a file."

            }), 400


        # ====================================
        # CHECK EXTENSION
        # ====================================

        filename = (
            file.filename.lower()
        )


        allowed_extensions = (

            ".txt",
            ".pdf",
            ".docx"

        )


        if not filename.endswith(
            allowed_extensions
        ):

            return jsonify({

                "error":
                "Only TXT, PDF and DOCX files are supported."

            }), 400


        # ====================================
        # EXTRACT TEXT
        # ====================================

        extracted_text = (
            extract_text_from_file(
                file
            )
        )


        if not extracted_text:

            return jsonify({

                "error":
                "No readable text found in the document."

            }), 400


        # ====================================
        # DOCUMENT SIZE LIMIT
        # ====================================

        document_length = len(
            extracted_text
        )


        print(
            "Document characters:",
            document_length
        )


        if (
            document_length >
            MAX_DOCUMENT_CHARACTERS
        ):

            return jsonify({

                "error":
                "Document is too large. "
                "Maximum supported text is "
                "50,000 characters."

            }), 400


        # ====================================
        # GET LANGUAGES
        # ====================================

        source = request.form.get(
            "source",
            "auto"
        )


        target = request.form.get(
            "target",
            "en"
        )


        # ====================================
        # LANGUAGE DETECTION
        # ====================================

        detection_text = (
            extracted_text[:4000]
        )


        if source == "auto":

            try:

                detected_code = detect(
                    detection_text
                )


                print(
                    "Document detected language:",
                    detected_code
                )


                source = detected_code


            except LangDetectException:

                return jsonify({

                    "error":
                    "Could not detect document language."

                }), 400

        else:

            detected_code = source


        detected_language = (
            LANGUAGE_NAMES.get(
                detected_code,
                detected_code.upper()
            )
        )


        # ====================================
        # SPLIT DOCUMENT
        # ====================================

        chunks = (
            split_text_into_chunks(
                extracted_text
            )
        )


        print(
            "Total translation chunks:",
            len(chunks)
        )


        # ====================================
        # TRANSLATE ALL CHUNKS
        # ====================================

        translated_chunks = []


        for index, chunk in enumerate(
            chunks
        ):

            print(
                f"Translating chunk "
                f"{index + 1}/{len(chunks)}"
            )


            translated_chunk = (
                translate_text(
                    chunk,
                    source,
                    target
                )
            )


            translated_chunks.append(
                translated_chunk
            )


        # ====================================
        # JOIN TRANSLATIONS
        # ====================================

        translation = "\n\n".join(
            translated_chunks
        ).strip()


        if not translation:

            return jsonify({

                "error":
                "Document translation failed."

            }), 500


        # ====================================
        # RESPONSE
        # ====================================

        return jsonify({

            "filename":
            file.filename,

            "extracted_text":
            extracted_text,

            "translation":
            translation,

            "detected_language":
            detected_language,

            "detected_code":
            detected_code,

            "target_language":
            LANGUAGE_NAMES.get(
                target,
                target
            ),

            "character_count":
            document_length,

            "chunks":
            len(chunks)

        })


    # ====================================
    # VALUE ERROR
    # ====================================

    except ValueError as e:

        return jsonify({

            "error":
            str(e)

        }), 400


    # ====================================
    # TIMEOUT
    # ====================================

    except requests.exceptions.Timeout:

        return jsonify({

            "error":
            "Translation service timed out while processing the document."

        }), 504


    # ====================================
    # REQUEST ERROR
    # ====================================

    except requests.exceptions.RequestException as e:

        print(
            "Document API Error:",
            e
        )


        return jsonify({

            "error":
            "Unable to connect to translation service."

        }), 503


    # ====================================
    # GENERAL ERROR
    # ====================================

    except Exception as e:

        print(
            "Document Error:",
            e
        )


        return jsonify({

            "error":
            "Unable to process the document."

        }), 500


# ========================================
# RUN APPLICATION
# ========================================

if __name__ == "__main__":

    app.run(
        debug=True
    )